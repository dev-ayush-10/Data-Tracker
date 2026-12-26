# Advanced SQL: 30 interview points (27-12-2026)

- Read one part at a time, then say each **Say it** line out loud.
- The quiz is in `advanced_sql_mcq.md`. Don't open it until you've finished reading.
- Examples use the tables from `24-12-2026/sql/sql_refresher.md`. Database details are for **PostgreSQL**.

| Part | Points |
|---|---|
| 1. Window functions | 1–5 |
| 2. Query tools | 6–10 |
| 3. Views | 11–12 |
| 4. Indexing | 13–19 |
| 5. Query performance | 20–23 |
| 6. Transactions and locks | 24–27 |
| 7. Vacuum, caching and scaling | 28–30 |

---

## Part 1: Window functions

### 1. Window function vs GROUP BY

- `GROUP BY` merges rows: one row per group.
- A window function keeps every row and adds a calculated column.

```sql
SELECT name, salary,
  AVG(salary) OVER (PARTITION BY department_id) AS dept_avg
FROM employees;
```

**Say it:** "GROUP BY collapses rows. A window function calculates across rows but keeps them all."

### 2. ROW_NUMBER vs RANK vs DENSE_RANK

They differ only when there are ties. Engineering salaries, highest first:

| salary | ROW_NUMBER | RANK | DENSE_RANK |
|---|---|---|---|
| 120000 | 1 | 1 | 1 |
| 120000 | 2 | 1 | 1 |
| 90000 | 3 | 3 | 2 |
| 90000 | 4 | 3 | 2 |
| 70000 | 5 | 5 | 3 |

- `RANK` leaves gaps after a tie. `DENSE_RANK` doesn't.
- "Second highest salary" means the second **different** salary, so use `DENSE_RANK`.

**Say it:** "ROW_NUMBER is always unique, RANK skips after ties, DENSE_RANK doesn't skip."

### 3. Top N per group

Number the rows inside each group, then filter outside.

```sql
WITH ranked AS (
  SELECT name, department_id, salary,
    DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT name, department_id, salary FROM ranked WHERE rnk <= 2;
```

- You can't write `WHERE rnk <= 2` in the same query, because `WHERE` runs **before** window functions.

**Say it:** "Window functions run after WHERE, so I filter on them in an outer query."

### 4. LAG and LEAD

- `LAG` reads the previous row. `LEAD` reads the next one.
- Used for "change since last time": month-on-month growth, days between orders.

```sql
SELECT id, amount,
  amount - LAG(amount) OVER (ORDER BY created_at, id) AS change
FROM orders
WHERE status = 'paid';
```

- The first row has nothing before it, so its result is `NULL`.

**Say it:** "LAG compares a row with the one before it, without a self join."

### 5. Window frames: ROWS vs RANGE

- With `ORDER BY` in `OVER`, the default frame runs from the start **to the current row, plus any ties with it** (`RANGE`).
- So tied rows all show the same running total. `ROWS` counts one row at a time.
- **The LAST_VALUE trap:** the default frame stops at the current row, so `LAST_VALUE` doesn't give the last row of the group. Extend the frame:

```sql
SELECT name, salary,
  LAST_VALUE(name) OVER (
    ORDER BY salary DESC, id
    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
  ) AS lowest_paid
FROM employees;
```

**Say it:** "The default frame ends at the current row and its ties, so I set the frame when that matters."

---

## Part 2: Query tools

### 6. CTE (WITH)

- A named temporary result that lives for one query. Mostly for readability.
- Since Postgres 12, a simple CTE used once is merged into the main query, so it's usually no slower than a subquery.
- `AS MATERIALIZED` forces it to be calculated once and stored for that query.

**Say it:** "A CTE is for readability. It isn't automatically a cache or a speed-up."

### 7. Recursive CTE

For trees: org charts, categories, folders. It has a starting query, then a part that refers to itself.

```sql
WITH RECURSIVE team AS (
  SELECT id, name, 1 AS level FROM employees WHERE name = 'Asha'
  UNION ALL
  SELECT e.id, e.name, t.level + 1
  FROM employees e
  JOIN team t ON e.manager_id = t.id
)
SELECT name, level FROM team ORDER BY level, id;
```

- Result: Asha 1, Ravi 2, Neha 2, Karan 3, Om 3.
- It's your recursion practice in SQL: the first part is the start, and it stops when a step finds no new rows.

**Say it:** "The base query runs once, then the recursive part repeats until it returns no rows."

### 8. EXISTS, IN and the NOT IN trap

- `EXISTS` only asks "is there at least one match?", so it can stop at the first.
- `NOT IN` breaks if the list contains a `NULL`: it returns **no rows at all**.

```sql
-- returns nothing, because orders has a NULL customer_id
SELECT name FROM customers
WHERE id NOT IN (SELECT customer_id FROM orders);

-- correct: Disha
SELECT name FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
```

- Why: `4 <> NULL` is unknown, not true, so no row can pass.

**Say it:** "I use NOT EXISTS over NOT IN, because one NULL makes NOT IN return nothing."

### 9. Upsert (ON CONFLICT)

- Insert the row, or update it if it already exists, in one safe statement.
- It needs a unique constraint or unique index on the conflict column.

```sql
INSERT INTO customers (id, name) VALUES (1, 'Aman S')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;
```

- `EXCLUDED` is the row you tried to insert.
- `DO NOTHING` is handy for duplicate webhooks: save the event ID, and if no row was inserted, you've already handled it.

**Say it:** "Checking first and then inserting has a race condition. ON CONFLICT doesn't."

### 10. Conditional aggregation

Several counts from one pass over the table.

```sql
SELECT
  COUNT(*) FILTER (WHERE status = 'paid')   AS paid,
  COUNT(*) FILTER (WHERE status = 'failed') AS failed
FROM orders;
```

- Databases without `FILTER`: `SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END)`.

**Say it:** "I use FILTER or CASE inside the aggregate, instead of one query per status."

---

## Part 3: Views

### 11. View

- A saved query with a name. It stores **no data**, so it runs again each time and is always up to date.
- Used to hide a complex join, or to show some users only certain columns.
- It doesn't make the query faster.

**Say it:** "A view is a saved query, not saved data."

### 12. Materialized view

- Stores the **result** on disk. Reads are fast, but the data is old until you refresh it.
- Good for dashboards and reports where slightly old numbers are fine.
- A plain `REFRESH` blocks reads while it runs. `REFRESH MATERIALIZED VIEW CONCURRENTLY` doesn't, but it needs a unique index on the view.

**Say it:** "A view is always fresh but recalculated. A materialized view is fast but can be out of date."

---

## Part 4: Indexing

### 13. How a B-tree index works

- A sorted, balanced tree. Finding a row takes a few steps instead of reading the whole table.
- It's the default type, and it helps with `=`, `<`, `>`, `BETWEEN`, `ORDER BY`, and prefix searches like `LIKE 'abc%'` (depending on collation).
- It doesn't help with `LIKE '%abc'`, because there's no known starting point.

**Say it:** "A B-tree keeps values sorted, so it helps with equality, ranges and sorting."

### 14. Composite index and column order

- An index on `(customer_id, created_at)` is sorted by customer, then by date inside each customer.
- Works well for: `customer_id` alone, or `customer_id` + `created_at`.
- Usually no good for `created_at` alone. Think of a phone book: easy by surname, useless by first name.
- Rule of thumb: columns you compare with `=` first, then the range or sort column.
- Postgres 18 can sometimes skip the first column ("skip scan"), but don't design around it.

**Say it:** "Leftmost columns first: equality, then range or sort."

### 15. Covering index and index-only scan

- If the index has every column the query needs, Postgres can answer from the index without visiting the table.

```sql
CREATE INDEX idx_orders_cover ON orders (customer_id) INCLUDE (amount);
```

- `INCLUDE` columns are carried along, but aren't used for searching or sorting.
- It works best on recently vacuumed tables. Otherwise Postgres still visits the table to check that rows are visible.

**Say it:** "A covering index holds all the columns the query needs, so the table lookup can be skipped."

### 16. Partial and expression indexes

```sql
-- partial: only index the rows you search for
CREATE INDEX idx_failed ON orders (created_at) WHERE status = 'failed';

-- expression: index the result of a function
CREATE INDEX idx_lower_name ON customers (LOWER(name));
```

- Partial: smaller and cheaper. The query's `WHERE` must match the condition.
- Expression: needed because `WHERE LOWER(name) = 'aman'` can't use a normal index on `name`.

**Say it:** "Partial indexes cover some rows. Expression indexes cover a calculated value."

### 17. Other index types

| Type | Use it for |
|---|---|
| **B-tree** | Almost everything |
| **GIN** | JSONB, arrays, full-text search |
| **GiST** | Locations, ranges, overlaps |
| **BRIN** | Huge tables stored in natural order, such as logs by time |
| **Hash** | `=` only |

**Say it:** "B-tree by default, GIN for JSONB and text search, BRIN for huge time-ordered tables."

### 18. Why Postgres ignores your index

- **The query matches a large part of the table.** Reading it all is cheaper.
- **The table is small.**
- **There's a function on the column:** `WHERE DATE(created_at) = '2026-12-05'`. Use a range instead:

```sql
SELECT id FROM orders
WHERE created_at >= '2026-12-05' AND created_at < '2026-12-06';
```

- **The statistics are old.** Run `ANALYZE`.
- **The types don't match,** so the column gets converted.

**Say it:** "The planner picks the cheapest plan, and sometimes that's a full scan."

### 19. What indexes cost

- Every `INSERT` and `DELETE`, and many `UPDATE`s, must update the indexes too. They also take disk and memory.
- Postgres indexes primary keys and unique columns for you, but **not foreign keys**. Add those yourself if you join or filter on them.
- On a live table, use `CREATE INDEX CONCURRENTLY`, so writes aren't blocked. It's slower and can't run inside a transaction.

**Say it:** "Indexes speed up reads and slow down writes, so I add them for real queries only."

---

## Part 5: Query performance

### 20. EXPLAIN vs EXPLAIN ANALYZE

- `EXPLAIN` shows the plan and guesses. `EXPLAIN ANALYZE` **really runs the query** and shows real times.
- So wrap an `UPDATE` or `DELETE` in `BEGIN; ... ROLLBACK;` when you analyze it.
- Look for: a sequential scan on a big table that returns few rows, and estimated rows far from actual rows (old statistics).

**Say it:** "I compare estimated and actual rows, then find the step taking the most time."

### 21. The three join methods

| Method | How it works | Good when |
|---|---|---|
| **Nested loop** | For each row on one side, look up the other | One side is small, the other is indexed |
| **Hash join** | Build a hash table from the smaller side | Big, unsorted tables joined with `=` |
| **Merge join** | Walk two sorted lists together | Both sides are already sorted |

**Say it:** "Nested loop for small sets, hash for big equality joins, merge for sorted inputs."

### 22. Keyset pagination vs OFFSET

- `OFFSET 100000` reads 100,000 rows and throws them away, so later pages get slower.
- Keyset remembers the last row you saw and continues from there:

```sql
SELECT id, created_at, amount
FROM orders
WHERE (created_at, id) < ('2026-12-09', 7)
ORDER BY created_at DESC, id DESC
LIMIT 3;
```

- With an index on `(created_at, id)`, every page is about equally fast.
- The catch: you can't jump straight to page 50.

**Say it:** "Keyset starts from the last seen row, so deep pages stay fast."

### 23. N+1 queries and connection pooling

- **N+1:** one query for 100 orders, then 100 more for their customers. Fix it with a `JOIN`, or one query using `WHERE id = ANY($1)`. ORMs often cause this.
- **Pooling:** opening a connection is slow, and each one is a separate process in Postgres. A pool (`pg.Pool`, PgBouncer) reuses a small number.
- A bigger pool isn't always faster. Too many connections compete for the same CPU and disk.

**Say it:** "I batch queries to avoid N+1, and reuse connections through a pool."

---

## Part 6: Transactions and locks

### 24. ACID and isolation levels

- **A**tomic: all or nothing. **C**onsistent: rules always hold. **I**solated: transactions don't disturb each other. **D**urable: committed data survives a crash.

| Level in Postgres | What you see |
|---|---|
| **Read Committed** (default) | Each **statement** sees the latest committed data |
| **Repeatable Read** | The whole **transaction** sees one snapshot |
| **Serializable** | The result is as if transactions ran one at a time |

- The two higher levels can fail with a serialization error, so your code must retry.

**Say it:** "Postgres defaults to Read Committed: a fresh snapshot for each statement."

### 25. MVCC

- Multi-Version Concurrency Control: an `UPDATE` writes a **new version** of the row and leaves the old one for transactions that still need it.
- So **readers don't block writers, and writers don't block readers**. Two writers on the same row do block each other.
- The cost: old versions ("dead rows") pile up. `VACUUM` cleans them up (point 28).

**Say it:** "Updates create new row versions, so reads and writes don't block each other."

### 26. Row locks

Two webhooks both read a balance of 100, and one update is lost. Lock the row first:

```sql
BEGIN;
SELECT balance FROM wallets WHERE user_id = 1 FOR UPDATE;
UPDATE wallets SET balance = balance + 50 WHERE user_id = 1;
COMMIT;
```

- **Pessimistic:** lock first with `FOR UPDATE`. Good when clashes are common.
- **Optimistic:** no lock. Update only `WHERE version = 5`, and retry if no row changed. Good when clashes are rare.
- `FOR UPDATE SKIP LOCKED` skips rows someone else has locked, so workers can share a job queue table.

**Say it:** "FOR UPDATE makes the second transaction wait, so no update is lost."

### 27. Deadlocks

- Transaction 1 holds row A and wants B. Transaction 2 holds B and wants A. Neither can move.
- Postgres notices and cancels one of them with an error. The other continues.
- Prevent it: always lock rows **in the same order** (such as by ID), keep transactions short, and retry the cancelled one.
- Never make a slow API call inside a transaction, because the locks are held the whole time.

**Say it:** "Lock in a consistent order, keep transactions short, and retry on deadlock."

---

## Part 7: Vacuum, caching and scaling

### 28. VACUUM

| Command | What it does |
|---|---|
| `VACUUM` | Marks dead-row space as reusable. Reads and writes continue. The file usually doesn't shrink. |
| `VACUUM FULL` | Rewrites the table and gives space back to the disk. **Blocks all reads and writes.** |
| `ANALYZE` | Updates the statistics the planner uses. Removes nothing. |

- **Autovacuum** does the first and last for you in the background. Don't turn it off.
- **Bloat** is wasted space from dead rows. A common cause is a transaction left open for hours, because `VACUUM` can't remove rows it might still need.
- `VACUUM` also prevents transaction ID wraparound, where Postgres runs out of transaction IDs.

**Say it:** "VACUUM makes dead space reusable. VACUUM FULL shrinks the file but locks the table."

### 29. Caching

- **Inside Postgres:** `shared_buffers` keeps recently used **data pages** in memory. It doesn't cache query results.
- **In front of Postgres:** Redis, usually cache-aside. Check Redis; on a miss, read the database, save it to Redis, and return it.
- On a write: update the database, then **delete** the cache key. Add an expiry (TTL) as a safety net.
- **Stampede:** a popular key expires and every request hits the database at once. Let one request rebuild it, and vary the TTLs.

**Say it:** "Postgres caches pages, not results. For results I use Redis or a materialized view."

### 30. Partitioning, replicas and sharding

| | What it is | Helps with |
|---|---|---|
| **Partitioning** | One table split into pieces, on the **same** server | Huge tables, deleting old data fast |
| **Read replica** | A full copy on another server | More reads |
| **Sharding** | Different rows on **different** servers | More writes, too much data for one server |

- Partitioning helps queries only if they filter on the partition key, because the other pieces can be skipped.
- Dropping an old partition is much faster than a huge `DELETE`, and leaves no dead rows.
- Replicas can lag, so a user may not see their own change. Read from the primary right after a write.
- Shard last. Joins and transactions across shards are hard.

**Say it:** "Fix queries and indexes, then cache, then add replicas, then partition, and shard last."

---

## If you only have 5 minutes

Know these cold: **2** (ranking), **8** (NOT IN and NULL), **14** (composite index order), **18** (why an index is ignored), **24** (isolation), **26** (row locks), **28** (VACUUM).
