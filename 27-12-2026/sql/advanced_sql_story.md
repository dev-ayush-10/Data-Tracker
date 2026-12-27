# Advanced SQL as one story: Aman's sweet shop

Every idea here is something that happens in one shop, followed by a tiny example with real numbers.

**How to use it**

1. Read one chapter. Before you look at a result table, **guess it first**. That guess is what makes it stick.
2. Cover the page and answer the **Recall** questions out loud.
3. Stop after 2 chapters. Next time, start with the old Recall questions.

The numbers match the points in `advanced_sql.md`. Database details are for **PostgreSQL**.

| In the shop | In Postgres |
|---|---|
| The big order register | Table |
| Sorted cards that say which page to open | Index |
| Crossed-out lines | Dead rows |
| The cleaner | `VACUUM` |
| A hand on the line | Row lock |
| The whiteboard at the counter | Redis cache |
| A photo pinned to the wall | Materialized view |
| A new shop in another city | Shard |

---

## Chapter 1: The staff race (window functions)

### 1. Window function vs GROUP BY

Aman has 3 staff, in 2 teams:

| name | team | sales |
|---|---|---|
| Asha | North | 100 |
| Ravi | North | 200 |
| Meera | South | 300 |

He wants each team's average sales. There are two ways to get it.

**GROUP BY** squashes each team into one row. Asha and Ravi become a single "North" row, so you can no longer see who sold what:

```sql
SELECT team, AVG(sales) AS team_avg FROM staff GROUP BY team;
```

| team | team_avg |
|---|---|
| North | 150 |
| South | 300 |

**A window function** works out the same averages but keeps all 3 rows. The average is just an extra column:

```sql
SELECT name, sales, AVG(sales) OVER (PARTITION BY team) AS team_avg FROM staff;
```

| name | sales | team_avg |
|---|---|---|
| Asha | 100 | 150 |
| Ravi | 200 | 150 |
| Meera | 300 | 300 |

Now he can see that Ravi is above his team's average and Asha is below it. The `GROUP BY` result can't show that.

**Remember:** 3 rows in. `GROUP BY` gives 1 row per team. A window function still gives 3.

### 2. ROW_NUMBER, RANK, DENSE_RANK

All three number the rows from highest to lowest. They differ only when there's a **tie**.

The next month, Asha and Ravi both sell 300:

| name | sales |
|---|---|
| Asha | 300 |
| Ravi | 300 |
| Meera | 200 |
| Karan | 100 |

Each function asks a different question:

| Function | The question it asks |
|---|---|
| `ROW_NUMBER` | Which line am I on? |
| `RANK` | How many **people** beat me? Then add 1. |
| `DENSE_RANK` | How many **different amounts** beat mine? Then add 1. |

**Work it out for Meera (200):**

- `ROW_NUMBER`: she's on line 3, so **3**.
- `RANK`: 2 people beat her, Asha and Ravi. 2 + 1 = **3**.
- `DENSE_RANK`: only 1 amount beats hers, which is 300. Two people have it, but it's one amount. 1 + 1 = **2**.

**Now Karan (100):**

- `ROW_NUMBER`: line 4, so **4**.
- `RANK`: 3 people beat him. 3 + 1 = **4**.
- `DENSE_RANK`: 2 amounts beat his, 300 and 200. 2 + 1 = **3**.

**And the tie, Asha and Ravi (300):**

- `RANK` and `DENSE_RANK`: nobody beats either of them. 0 + 1 = **1** for both.
- `ROW_NUMBER`: they're on different lines, so one gets **1** and the other gets **2**. With a tie, which one comes first is random unless you add another sort column, such as `id`.

```sql
SELECT name, sales,
  ROW_NUMBER() OVER (ORDER BY sales DESC, name) AS row_num,
  RANK()       OVER (ORDER BY sales DESC) AS rnk,
  DENSE_RANK() OVER (ORDER BY sales DESC) AS dense_rnk
FROM next_month;
```

| name | sales | row_num | rnk | dense_rnk |
|---|---|---|---|---|
| Asha | 300 | 1 | 1 | 1 |
| Ravi | 300 | 2 | 1 | 1 |
| Meera | 200 | 3 | 3 | 2 |
| Karan | 100 | 4 | 4 | 3 |

`RANK` goes 1, 1, 3: the 2 is missing. `DENSE_RANK` goes 1, 1, 2: nothing is missing.

**Which one do you use?**

| You want | Use | Why |
|---|---|---|
| Exactly one row per customer, such as their latest order | `ROW_NUMBER` | It never repeats a number |
| The second-highest salary | `DENSE_RANK` | Number 2 always exists if there are two different salaries. With `RANK` it can be missing, as above |
| A competition result | `RANK` | After two winners, the next person is 3rd |

**Remember:** `ROW_NUMBER` counts lines, `RANK` counts people, `DENSE_RANK` counts amounts.

### 3. Top seller in each team

Back to the 3 staff from point 1. Aman wants the best seller in each team. This fails:

```text
SELECT name FROM staff
WHERE RANK() OVER (PARTITION BY team ORDER BY sales DESC) = 1;   -- error
```

`WHERE` runs **before** the ranks are handed out, so there's nothing to filter on yet. Hand them out first, then pick:

```sql
WITH ranked AS (
  SELECT name, team, sales,
    RANK() OVER (PARTITION BY team ORDER BY sales DESC) AS rnk
  FROM staff
)
SELECT name, team, sales FROM ranked WHERE rnk = 1;
```

| Inside `ranked` | team | sales | rnk | Kept? |
|---|---|---|---|---|
| Ravi | North | 200 | 1 | yes |
| Asha | North | 100 | 2 | no |
| Meera | South | 300 | 1 | yes |

**Remember:** rank inside, filter outside.

### 4. LAG and LEAD

"Did we do better than yesterday?" Each row needs to see the row before it.

```sql
SELECT day, total,
  LAG(total) OVER (ORDER BY day) AS yesterday,
  total - LAG(total) OVER (ORDER BY day) AS change
FROM daily;
```

| day | total | yesterday | change |
|---|---|---|---|
| 1 | 100 | NULL | NULL |
| 2 | 150 | 100 | 50 |
| 3 | 120 | 150 | -30 |

Day 1 is `NULL` because there's no day before it. `LEAD` does the same thing with the **next** row.

**Remember:** `LAG` looks back, `LEAD` looks ahead.

### 5. Running totals and ties

Three sales. B and C happened on the same day:

```sql
SELECT id, day, amount,
  SUM(amount) OVER (ORDER BY day) AS by_default,
  SUM(amount) OVER (ORDER BY day, id
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS row_by_row
FROM sales;
```

| id | day | amount | by_default | row_by_row |
|---|---|---|---|---|
| A | 1 | 100 | 100 | 100 |
| B | 2 | 200 | **350** | 300 |
| C | 2 | 50 | **350** | 350 |

By default, the total means "everything up to the end of this day". B and C share a day, so B's total already includes C.

**The same default causes the LAST_VALUE trap.** The window stops at the current row, so "the last value" is the last one **so far**, not the last one overall. To see to the end, use `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.

**Remember:** by default, a window stops at the current row, plus any ties.

**Recall**
- 10 employees in 4 departments. How many rows from `GROUP BY`? How many from a window function?
- Scores are 90, 90, 80. What does each ranking function give the 80?
- Why can't you filter on a rank in the same query's `WHERE`?

---

## Chapter 2: Aman's shortcuts (query tools)

### 6. CTE

"Which staff sold more than the shop average?" Aman works out the average on a sticky note, then uses the note:

```sql
WITH shop AS (SELECT AVG(sales) AS avg_sales FROM staff)
SELECT s.name, s.sales
FROM staff s JOIN shop ON s.sales > shop.avg_sales;
```

The note says 200, so only Meera (300) is returned. When the query ends, the note goes in the bin. The next query can't use it.

**Remember:** a CTE makes a query easier to read. It isn't a cache.

### 7. Recursive CTE

"Who works under Asha, all the way down?" Neha and Ravi report to Asha. Om reports to Ravi.

```sql
WITH RECURSIVE under_asha AS (
  SELECT id, name, 1 AS level FROM people WHERE name = 'Asha'
  UNION ALL
  SELECT p.id, p.name, u.level + 1
  FROM people p JOIN under_asha u ON p.manager_id = u.id
)
SELECT name, level FROM under_asha ORDER BY level, id;
```

| Round | Question | Found |
|---|---|---|
| 1 | Where do we start? | Asha |
| 2 | Who reports to Asha? | Ravi, Neha |
| 3 | Who reports to Ravi or Neha? | Om |
| 4 | Who reports to Om? | Nobody, so it stops |

**Remember:** a start, then a step that repeats until it finds nobody new.

### 8. The NOT IN trap

Customers are 1, 2 and 3. The orders list has these customer IDs: **1, 2, NULL** (a guest). Who never ordered? Clearly 3.

But `WHERE id NOT IN (1, 2, NULL)` returns **nobody**. For customer 3, SQL checks:

| Check | Answer |
|---|---|
| Is 3 different from 1? | Yes |
| Is 3 different from 2? | Yes |
| Is 3 different from NULL? | **Don't know** |

`NULL` means "unknown", and an unknown ID could be 3. SQL isn't certain, so customer 3 is left out. The clerk is reading a list with one smudged name, and he won't swear that anybody is missing from it.

```sql
SELECT id FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
```

This asks "can you find an order with ID 3?" The answer is a plain no, so customer 3 is returned.

**Remember:** one `NULL` in the list makes `NOT IN` return nothing. Use `NOT EXISTS`.

### 9. Upsert

A payment service sends the same event, `evt_7`, twice at the same moment. With "check, then insert":

| Time | Clerk 1 | Clerk 2 |
|---|---|---|
| 1 | Is `evt_7` in the book? No | |
| 2 | | Is `evt_7` in the book? No |
| 3 | Adds it, credits the money | |
| 4 | | Adds it, credits the money **again** |

Make it one step, with a unique constraint on `event_id`:

```sql
INSERT INTO events (event_id) VALUES ('evt_7') ON CONFLICT (event_id) DO NOTHING;
```

The first clerk adds 1 row, so he credits the money. The second adds 0 rows, so he knows to stop. To update the existing row instead, use `DO UPDATE SET ...`.

**Remember:** checking and then inserting leaves a gap. `ON CONFLICT` has no gap.

### 10. Counting two things in one pass

The orders are: paid, paid, failed, paid. Aman walks through them **once**, with a counter in each hand:

```sql
SELECT COUNT(*) FILTER (WHERE status = 'paid') AS paid,
       COUNT(*) FILTER (WHERE status = 'failed') AS failed
FROM order_log;
```

| paid | failed |
|---|---|
| 3 | 1 |

**Remember:** `FILTER` puts a condition on one count, not on the whole query.

**Recall**
- The list is (5, NULL). What does `WHERE id NOT IN (list)` return, and why?
- Why is "check, then insert" unsafe with two clerks?

---

## Chapter 3: The recipe and the photo (views)

### 11 and 12. View vs materialized view

- A **view** is a recipe card. It stores the query, not the result, so you cook every time you use it.
- A **materialized view** is a photo of the finished dish. It stores the result.

Watch what each one says about today's total sales:

| Time | What happens | View | Materialized view |
|---|---|---|---|
| 9:00 | Total is 500, photo taken | 500 | 500 |
| 10:00 | A new order for 100 | **600** | 500 (old) |
| 11:00 | `REFRESH` runs | 600 | **600** |

If the query takes 20 seconds, the view takes 20 seconds **every time**. The materialized view takes 20 seconds only when it refreshes, and reading it is quick.

A plain `REFRESH` makes readers wait. `REFRESH MATERIALIZED VIEW CONCURRENTLY` lets them keep reading the old result, but needs a unique index on the materialized view.

**Remember:** a view is fresh but does the work every time. A materialized view is quick but can be old.

**Recall**
- A dashboard query takes 20 seconds, and hour-old numbers are fine. Which one, and why?

---

## Chapter 4: The box of cards (indexing)

### 13. B-tree index

The register has 1,000,000 orders in no useful order. To find order 73, Aman reads page after page. So he makes sorted cards, with signs that narrow it down:

> 1 to 500,000 go left → 1 to 1,000 go left → 73 is on page 412

That takes a few steps instead of a million lines.

Because the cards are **sorted**, they also help with ranges (`amount > 500`) and `ORDER BY`. They help with names starting with "Am", but not names **ending** in "an", because the cards are sorted by the first letter.

**Remember:** sorted cards help with equals, ranges and sorting.

### 14. Composite index

An index on `(customer_id, created_at)` puts the cards in this order:

| customer_id | created_at |
|---|---|
| 1 | 3 Dec |
| 1 | 9 Dec |
| 2 | 1 Dec |
| 2 | 9 Dec |
| 3 | 2 Dec |

- **Customer 2?** Their cards are side by side. Fast.
- **Customer 2, after 5 Dec?** Go to customer 2, and the dates are already sorted. Fast.
- **Everyone on 9 Dec?** Those cards are scattered: one under customer 1, one under customer 2. The index barely helps.

It's a phone book: easy by surname, useless if you only know the first name.

**Remember:** the first column matters most. Put `=` columns first, then the range or sort column.

### 15. Covering index

`SELECT amount FROM orders WHERE customer_id = 2`

- **Index on `customer_id`:** find the card, then open the register to read the amount. Two stops.
- **Index on `customer_id` that also carries `amount`:** the answer is on the card. One stop.

```text
CREATE INDEX idx_cover ON orders (customer_id) INCLUDE (amount);
```

**Remember:** if the card has every column you asked for, the register can stay closed.

### 16. Partial and expression indexes

**Partial:** out of 1,000,000 orders, 2,000 failed, and Aman only ever searches the failed ones. So he makes 2,000 cards, not a million:

```sql
CREATE INDEX idx_failed ON orders (created_at) WHERE status = 'failed';
```

**Expression:** the cards are sorted by `Aman`, `Bela`, `aman`. You search with `LOWER(name) = 'aman'`, but no card is sorted by the lowercase name. So make cards that are:

```sql
CREATE INDEX idx_lower ON customers (LOWER(name));
```

**Remember:** partial means cards for some rows. Expression means cards sorted by a calculated value.

### 17. Other index types

| Type | Picture | Use it for |
|---|---|---|
| **GIN** | The index at the back of a book: "sugar: pages 4, 19, 52" | JSONB, arrays, text search |
| **BRIN** | A label on each shelf: "January is here" | Huge logs stored in time order |
| **GiST** | A map: "what's near here?" | Locations, overlapping times |
| **Hash** | Numbered lockers: you need the exact key | `=` only |

**Remember:** B-tree unless you have a reason. GIN for JSONB is the one interviewers ask about.

### 18. Why your index is ignored

| You asked for | Why the cards don't help | What to do |
|---|---|---|
| `status = 'paid'`, and 95% are paid | Card, page, card, page, 950,000 times. Reading straight through is quicker | Nothing, Postgres is right |
| Anything in a 50-row table | The whole register is one page | Nothing |
| `DATE(created_at) = '2026-12-05'` | Cards are sorted by `created_at`, not by `DATE(created_at)` | Ask for a range |
| Something in a table that just changed a lot | Postgres is guessing from old numbers | Run `ANALYZE` |

The range version of the date query:

```sql
SELECT id FROM orders WHERE created_at >= '2026-12-05' AND created_at < '2026-12-06';
```

**Remember:** Postgres picks the cheapest way, and sometimes that's reading everything.

### 19. What indexes cost

A table with 5 indexes gets a new order. That's 1 line in the register **and 5 new cards**. Reading gets faster, writing gets slower.

Postgres makes cards for primary keys and unique columns by itself, but **not for foreign keys**. If you often look up orders by `customer_id`, add that index yourself.

On a live table, use `CREATE INDEX CONCURRENTLY`, so new orders can still come in while the cards are being written.

**Remember:** every index is extra work on every insert.

**Recall**
- Index on `(customer_id, created_at)`. Why is "everyone on 9 Dec" slow?
- 95% of orders are paid. Why is ignoring the index the right choice?
- Which columns does Postgres not index for you?

---

## Chapter 5: The slow day (performance)

### 20. EXPLAIN vs EXPLAIN ANALYZE

- **`EXPLAIN`:** "How **would** you do this?" The clerk describes his plan and guesses. Nothing runs.
- **`EXPLAIN ANALYZE`:** "**Do it**, and I'll time you." It really runs.

So `EXPLAIN ANALYZE DELETE FROM orders` **deletes your orders**. Wrap it in `BEGIN;` and `ROLLBACK;`.

What to look for, in a made-up example:

```text
Seq Scan on orders  (rows=10) (actual rows=90000)
```

He guessed 10 rows and found 90,000. A guess that wrong leads to a bad plan, so run `ANALYZE` to update his numbers.

**Remember:** `EXPLAIN` guesses. `EXPLAIN ANALYZE` runs it.

### 21. Three ways to join

Match orders with their customers:

| Method | What the clerk does | Best when |
|---|---|---|
| **Nested loop** | Takes one order, looks up its customer, repeats | 5 orders, and customers are indexed |
| **Hash join** | Puts all customers into labelled pigeonholes, then drops each order into the right one | 1,000,000 orders, joined with `=` |
| **Merge join** | Lays out two piles already sorted by customer, and walks down both together | Both sides are already sorted |

**Remember:** few rows, nested loop. Big piles, hash. Already sorted, merge.

### 22. Keyset pagination

You're showing orders 3 at a time, newest first: 9, 8, 7, then 6, 5, 4, then 3, 2, 1.

- **`OFFSET 6`:** the clerk reads 9, 8, 7, 6, 5, 4, throws them away, then gives you 3, 2, 1. On page 10,000 he throws away 30,000 rows.
- **Keyset:** you say, "The last one I saw was **4**." He goes straight there and gives you the next three:

```sql
SELECT id FROM big_orders WHERE id < 4 ORDER BY id DESC LIMIT 3;
```

It's a bookmark. But with only a bookmark, you can't jump to page 50, because you don't know where it starts.

**Remember:** `OFFSET` counts from the beginning. Keyset carries on from your bookmark.

### 23. N+1 and connection pools

**N+1:** you load 100 orders, then loop over them to load each customer:

```js
const orders = await getOrders();                  // 1 query
for (const o of orders) await getCustomer(o.customer_id);   // 100 more
```

That's **101** trips to the storeroom. Take a trolley: one `JOIN`, or one query with all the IDs.

**Pool:** opening a database connection is slow, like hiring a new clerk for every customer. A pool keeps, say, 10 clerks. The 11th customer waits a moment for one to be free. Hiring 500 clerks doesn't help, because they all crowd around the same register.

**Remember:** a query inside a loop is a warning sign.

**Recall**
- What happens if you run `EXPLAIN ANALYZE` on a `DELETE`?
- You load 50 posts, then each author in a loop. How many queries?
- What can `OFFSET` do that keyset can't?

---

## Chapter 6: Two clerks, one register (transactions)

### 24. ACID and isolation

Aman moves 100 rupees from his wallet to Bela's:

- **Atomic:** if the power fails halfway, neither wallet changes.
- **Consistent:** a rule like "no balance below 0" is never broken.
- **Isolated:** other clerks don't see the half-finished move.
- **Durable:** once it's committed, a crash can't lose it.

**Isolation levels** answer one question: if someone changes a price while I'm working, do I see it?

| Time | Clerk 1 | Clerk 2 |
|---|---|---|
| 1 | Reads the price: 100 | |
| 2 | | Changes it to 120, commits |
| 3 | Reads the price again: **?** | |

- **Read Committed** (the default): **120**. Every query looks at the register again.
- **Repeatable Read:** **100**. He took a photo at his first query and keeps using it.
- **Serializable:** also **100**, and the final result must match the clerks working one after another. If it can't, one gets an error and must retry.

**Remember:** Read Committed looks again for every query. Repeatable Read uses one photo.

### 25. MVCC

**The shop's rule: nobody erases. To change a line, cross it out and write a new one.**

| Time | Clerk 1 | Clerk 2 |
|---|---|---|
| 1 | | Crosses out "100", writes "120", hasn't committed |
| 2 | Reads the price: gets **100**, with no waiting | |
| 3 | | Commits |
| 4 | Runs a new query: gets **120** | |

Clerk 1 didn't have to wait, because the old line was still there to read. The cost is that crossed-out lines pile up, and someone must clean them (point 28).

**Remember:** an update writes a new version, so readers and writers don't block each other.

### 26. Row locks

A wallet has 100. Two webhooks each add 50. It should end at **200**:

| Time | Webhook 1 | Webhook 2 |
|---|---|---|
| 1 | Reads 100 | |
| 2 | | Reads 100 |
| 3 | Writes 150 | |
| 4 | | Writes **150** |

One payment vanished. There are three ways to deal with this:

- **`SELECT ... FOR UPDATE`:** webhook 1 puts his **hand on the line**. Webhook 2 has to wait, then reads 150 and writes 200.
- **Optimistic:** no hand. Each row has a version number. Webhook 2 says, "Write 150, **only if it's still version 1**." It's now version 2, so nothing changes, and he starts again.
- **For simple sums**, let the database do the maths: `SET balance = balance + 50`. There's no old value in your code to go wrong.

`SKIP LOCKED` is for job queues. Worker 1 has job A, so worker 2 doesn't wait. He takes job B.

**Remember:** if you read, then calculate, then write, lock the row first.

### 27. Deadlock

| Time | Clerk 1 (A pays B) | Clerk 2 (B pays A) |
|---|---|---|
| 1 | Hand on A | |
| 2 | | Hand on B |
| 3 | Wants B, waits | |
| 4 | | Wants A, waits |

Both would wait forever. Postgres spots it, cancels one with an error, and the other finishes. Your code should retry the cancelled one.

**The fix:** everyone locks the **lower ID first**. Now both clerks reach for A first. One gets it, and the other waits without holding anything.

**Remember:** same order for everyone, so no circle can form.

**Recall**
- Another transaction commits between your two reads. What does the default level show the second time?
- Balance is 100, and two webhooks each add 50. How do you end up with 150?
- Why does locking the lower ID first prevent a deadlock?

---

## Chapter 7: The shop gets big (vacuum, caching, scaling)

### 28. VACUUM

The register has 1,000 lines. 100 are live and 900 are crossed out, because nobody erases.

| | Register afterwards | Can customers use the shop? |
|---|---|---|
| **`VACUUM`** | Usually still 1,000 lines long, but 900 can be **reused** | Yes |
| **`VACUUM FULL`** | A new register with 100 lines | **No**, it's closed until he finishes |
| **`ANALYZE`** | No change. Aman only updates his notes on what's inside | Yes |

- **Autovacuum:** the cleaner comes by herself. Don't turn her off.
- **Bloat:** a register full of crossed-out lines. A common cause is a transaction left open for hours. It might still need the old lines, so the cleaner can't touch them.

**Remember:** `VACUUM` makes space reusable. `VACUUM FULL` makes the file smaller, but locks the table.

### 29. Caching

Two different things get called a cache:

- **`shared_buffers`:** register **pages** left open on the desk. Postgres still has to work out the answer from them.
- **Redis:** a whiteboard with the **finished answer** on it.

How the whiteboard works, for the price of a laddu:

| Step | Whiteboard | What happens |
|---|---|---|
| Someone asks the price | Empty | Read the register (10), write 10 on the board |
| Someone else asks | 10 | Answer from the board |
| The price becomes 12 | 10 | Update the register, then **wipe the board** |
| Someone asks again | Empty | Read the register (12), write 12 on the board |

If you forget to wipe it, customers keep hearing 10. That's why entries also get an expiry time.

**Stampede:** the board is wiped while 1,000 people are waiting, and all 1,000 run to the register. Send **one** person, and let the rest wait for the answer.

**Remember:** Postgres keeps pages. Redis keeps answers. On a change, delete the key.

### 30. Replicas, partitions, shards

| Problem | What Aman does | Name | The catch |
|---|---|---|---|
| Too many people **reading** | Makes a photocopy of the register for readers | **Read replica** | It can be slightly behind |
| The register is **too thick** | Uses one register per month, in the same shop | **Partitioning** | It only helps if you say which month |
| Too much **writing**, or too much data for one shop | Opens shops in other cities, each with its own customers | **Sharding** | "Total for all customers" means calling every shop |

- **Why partitioning is nice for old data:** to delete January, throw away the January register. That's far quicker than crossing out a million lines, and leaves nothing to clean.
- **The replica catch:** a customer changes their address, reloads, and sees the old one. After a write, read from the main register.

**Remember:** fix the query, add an index, cache, then replicas, then partitions. Shard last.

**Recall**
- The file is 50 GB, mostly dead rows. What does a plain `VACUUM` change, and what stays the same?
- The price changes. What do you do to the Redis key?
- Partitioning or sharding: which one still uses a single server?

---

## The story in 10 lines

1. `GROUP BY` squashes rows. A window function keeps them.
2. Two golds, no silver: that's `RANK`.
3. One smudged name ruins `NOT IN`.
4. A view is a recipe. A materialized view is a photo.
5. A composite index is a phone book.
6. `EXPLAIN ANALYZE` really does it.
7. Keyset is a bookmark.
8. Nobody erases, so readers don't wait.
9. A hand on the line stops lost updates. The same order for everyone stops deadlocks.
10. The cleaner works while the shop is open. `VACUUM FULL` closes it.

**In the interview:** use the story to remember, then say the technical line. Not "a hand on the line", but "I'd lock the row with `SELECT ... FOR UPDATE`."
