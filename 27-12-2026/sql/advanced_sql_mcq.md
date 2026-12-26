# Advanced SQL: 20 MCQs (27-12-2026)

- Read `advanced_sql.md` first, then close it.
- One correct answer per question. Pick the **best** option. The database is PostgreSQL.
- Write your letter after `Answer:`, and a few words after `Why:`.
- If you're guessing, write `guess` in `Why:`. A lucky guess is still a topic to revise.
- Target: about 25 minutes, no searching.

---

## Part 1: Window functions and queries

### Q1. Salaries are 100, 100, 90, 80. What does `RANK()` give, highest first?

- A) 1, 2, 3, 4
- B) 1, 1, 3, 4
- C) 1, 1, 2, 3
- D) 1, 1, 2, 4

Answer:
Why:

### Q2. Why does `WHERE rn = 1` fail when `rn` is a `ROW_NUMBER()` in the same query?

- A) `ROW_NUMBER()` can only be used together with `GROUP BY`
- B) `rn` must be compared using `HAVING` instead
- C) `ROW_NUMBER()` returns text, so it can't equal 1
- D) `WHERE` runs before window functions are calculated

Answer:
Why:

### Q3. You want each month's revenue next to the previous month's. Which fits best?

- A) `LAG(revenue) OVER (ORDER BY month)`
- B) `LEAD(revenue) OVER (ORDER BY month)`
- C) `RANK() OVER (ORDER BY month)`
- D) `SUM(revenue) OVER (ORDER BY month)`

Answer:
Why:

### Q4. Two orders share a date. `SUM(amount) OVER (ORDER BY created_at)` shows the same total for both. Why?

- A) `SUM` removes duplicate dates before adding
- B) The two rows were merged into one group
- C) The default frame includes rows tied with the current row
- D) Window functions ignore every row after the first tie

Answer:
Why:

### Q5. `orders.customer_id` contains one `NULL`. What does `WHERE id NOT IN (SELECT customer_id FROM orders)` return?

- A) Customers who have no orders
- B) No rows at all
- C) An error about comparing with `NULL`
- D) Every customer in the table

Answer:
Why:

### Q6. The same payment webhook can arrive twice at the same moment. Which is safest?

- A) `INSERT ... ON CONFLICT (event_id) DO NOTHING`, with a unique index on `event_id`
- B) `SELECT` the event first, and `INSERT` only if it isn't found
- C) `INSERT` every event, and delete the duplicates every night
- D) `INSERT` inside a transaction, with a normal index on `event_id`

Answer:
Why:

---

## Part 2: Views and indexes

### Q7. A dashboard runs a 20-second query. Numbers up to an hour old are fine. What fits best?

- A) A normal view, because it stores the result
- B) A CTE, because Postgres reuses it between requests
- C) A recursive CTE, refreshed every hour
- D) A materialized view, refreshed every hour

Answer:
Why:

### Q8. You have an index on `(customer_id, created_at)`. Which query benefits least?

- A) `WHERE customer_id = 5`
- B) `WHERE customer_id = 5 AND created_at > '2026-12-01'`
- C) `WHERE created_at > '2026-12-01'`
- D) `WHERE customer_id = 5 ORDER BY created_at`

Answer:
Why:

### Q9. `created_at` is indexed, but `WHERE DATE(created_at) = '2026-12-05'` scans the whole table. Best fix?

- A) Run `VACUUM FULL` on the table
- B) Add a second identical index on `created_at`
- C) Replace `=` with `LIKE`
- D) Rewrite it as `>= '2026-12-05' AND < '2026-12-06'`

Answer:
Why:

### Q10. 95% of orders are `paid`. Why might `WHERE status = 'paid'` ignore the index on `status`?

- A) Postgres can't index text columns
- B) Reading almost the whole table directly is cheaper
- C) An index only works on unique values
- D) The index is used only when there is an `ORDER BY`

Answer:
Why:

### Q11. You search inside a `JSONB` column with `@>`. Which index type fits?

- A) GIN
- B) B-tree
- C) BRIN
- D) Hash

Answer:
Why:

### Q12. What does Postgres **not** index automatically?

- A) Primary keys
- B) Columns with a `UNIQUE` constraint
- C) Foreign key columns
- D) A primary key made of two columns

Answer:
Why:

---

## Part 3: Performance and transactions

### Q13. You run `EXPLAIN ANALYZE DELETE FROM orders;` in production. What happens?

- A) It shows the plan without running anything
- B) It runs on a temporary copy of the table
- C) It asks for confirmation before deleting
- D) It really deletes the rows, then shows the timings

Answer:
Why:

### Q14. What is the main drawback of keyset pagination?

- A) You can't jump straight to page 50
- B) It gets slower on later pages
- C) It can't use an index
- D) It works only with number columns

Answer:
Why:

### Q15. In Postgres, one transaction is updating a row. Another runs a plain `SELECT` on it. What happens?

- A) The `SELECT` waits until the update commits
- B) The `SELECT` returns the old version straight away
- C) The `SELECT` returns the new, uncommitted value
- D) The `SELECT` fails with a lock error

Answer:
Why:

### Q16. In the default isolation level, you run the same `SELECT` twice in one transaction. Can the results differ?

- A) No, a transaction always sees one snapshot
- B) No, because the first `SELECT` locks the rows
- C) Yes, if another transaction commits a change in between
- D) Yes, because you can see other transactions' uncommitted changes

Answer:
Why:

### Q17. Two transfers run at once: A to B, and B to A. They sometimes deadlock. Best prevention?

- A) Always lock the account with the lower ID first
- B) Turn off autovacuum during transfers
- C) Use a bigger connection pool
- D) Add an index on the balance column

Answer:
Why:

---

## Part 4: Vacuum, caching and scaling

### Q18. A table is 50 GB, mostly dead rows. You run a plain `VACUUM`. What is the usual result?

- A) The file shrinks to the size of the live rows
- B) All reads and writes stop until it finishes
- C) Only the planner statistics are updated
- D) The space becomes reusable, but the file stays about the same size

Answer:
Why:

### Q19. What does `shared_buffers` keep in memory?

- A) The results of recent queries
- B) The connections waiting for a free slot
- C) Recently used table and index pages
- D) Rows waiting for `VACUUM` to delete them

Answer:
Why:

### Q20. A logs table is partitioned by month. You delete logs older than a year. Why is partitioning useful here?

- A) Each month is stored on a different server
- B) Dropping an old partition is fast and leaves no dead rows
- C) Postgres deletes old partitions automatically
- D) `DELETE` skips the indexes on partitioned tables

Answer:
Why:

---

## Score

When you're done, tell me and I'll check them.

- Total: __ / 20
- Topics to revise:
