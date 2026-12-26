# Advanced SQL as one story: Aman's sweet shop

Every database idea here is something that happens in one shop. Remember the shop and you'll remember the SQL.

**How to use it**

1. Read one chapter, about 3 minutes.
2. Cover the page and answer the **Recall** questions out loud.
3. Stop after 2 chapters. Next time, start with the old Recall questions.

Numbers in brackets, like (13), point to the full version in `advanced_sql.md`.

**The whole shop in one table**

| In the shop | In Postgres |
|---|---|
| The big order register | Table |
| Sorted cards that say which page to open | Index |
| Crossed-out lines | Dead rows |
| The cleaner | `VACUUM` |
| A hand on the page | Row lock |
| The whiteboard at the counter | Redis cache |
| A report pinned to the wall | Materialized view |
| A new shop in another city | Shard |

---

## Chapter 1: The staff race (window functions)

Aman ranks his staff by sales. He could write **one total per team**, but then the names disappear. That's `GROUP BY`. Instead, he keeps every name and writes the team average **next to it**. That's a window function. (1)

Two people tie for first. What does the third person get?

- **ROW_NUMBER:** a queue. Nobody shares a place: 1, 2, 3.
- **RANK:** the Olympics. Two golds, so no silver: 1, 1, **3**.
- **DENSE_RANK:** a kind teacher. No place is skipped: 1, 1, **2**. (2)

He wants the top 2 in each team. He must **hand out the ranks first, then pick**, so the filter goes in an outer query. (3)

Then he compares today with yesterday. `LAG` looks **back**, `LEAD` looks **ahead**. (4)

For a running total, two sales on the same date are counted **together**, because the default frame includes ties. `ROWS` counts them one at a time. (5)

**Recall**
- Two people tie for first. What does each of the three functions give the third person?
- Why can't you filter on a rank in the same query's `WHERE`?

---

## Chapter 2: Aman's shortcuts (query tools)

- **CTE:** a sticky note with a name on it. It makes a long calculation readable, then goes in the bin. It's for tidiness, not speed. (6)
- **Recursive CTE:** "Who works under Asha? And who works under them?" He keeps asking until nobody is left. (7)
- **The NOT IN trap:** Aman asks, "Who is **not** on this list?" One name on the list is smudged. The clerk says, "The smudge could be anyone, so I can't be sure about anybody," and returns **nobody**. The smudge is `NULL`. Use `NOT EXISTS`. (8)
- **Upsert:** "If the customer is in the book, update them. If not, add them." One instruction, so two clerks can't both add the same person. It needs a unique column. (9)
- **FILTER:** he counts paid and failed orders in **one** walk through the register, with two counters in his hand. (10)

**Recall**
- What does one smudged name do to `NOT IN`?
- Why is "check, then insert" unsafe with two clerks?

---

## Chapter 3: The recipe and the photo (views)

- **View = a recipe card.** It holds instructions, not food. You cook every time, so it's always fresh and never faster.
- **Materialized view = a photo of the finished dish, pinned to the wall.** Instant to look at, but it shows how things were when it was taken. `REFRESH` takes a new photo. (11, 12)
- A plain `REFRESH` covers the wall while it works. `CONCURRENTLY` lets people keep looking at the old photo, but it needs a unique index.

**Recall**
- Which one can be out of date? Which one stores no data?

---

## Chapter 4: The box of cards (indexing)

The register now has a million lines. Finding one order means reading all of it, so Aman makes a box of **sorted cards**, each saying which page to open. That's a **B-tree index**. (13)

- **Composite index:** a phone book, sorted by surname, then first name. Easy to find "Singh", or "Singh, Ayush". Useless for "everyone called Ayush". So **the leftmost column matters**. (14)
- **Covering index:** the card already has the amount on it, so he doesn't open the register at all. (15)
- **Partial index:** a small box with cards only for **failed** orders. (16)
- **Expression index:** cards sorted by lowercase name, for people who search in lowercase. (16)
- **Special boxes:** **GIN** is the index at the back of a book, where one word points to many pages (JSONB, text search). **BRIN** is a label on each shelf, "January is here" (huge logs in time order). (17)

**When does Aman ignore the cards?** (18)

- You asked for nearly every order. Reading the register straight through is quicker.
- The register is only two pages long.
- You asked for `DATE(created_at)`, but the cards are sorted by the full `created_at`. Ask for a range instead.
- His idea of what's in the shop is old. Run `ANALYZE`.

**The price:** every new order also means writing new cards. More boxes mean faster reading and slower writing. And nobody makes cards for **foreign keys** unless you ask. (19)

**Recall**
- Index on `(customer_id, created_at)`. Why doesn't it help much with `created_at` alone?
- Give two reasons an index gets ignored.

---

## Chapter 5: The slow day (performance)

Customers complain, so Aman investigates.

- **EXPLAIN** is asking the clerk, "How **would** you do it?" **EXPLAIN ANALYZE** is, "**Do it**, and I'll time you." So never try it on a `DELETE` without `BEGIN` and `ROLLBACK`. (20)
- **Three ways to match orders with customers:** (21)
  - **Nested loop:** take one order, look up its customer, repeat. Good for a few orders.
  - **Hash join:** put all the customers in labelled pigeonholes first, then go through the orders. Good for big piles.
  - **Merge join:** two sorted piles, walked down side by side.
- **OFFSET** is counting 100,000 lines from the start every time. **Keyset** is a **bookmark**: carry on from the last line you read. The catch is that you can't jump to page 50. (22)
- **N+1** is walking to the storeroom 100 times for 100 boxes. Take a trolley: one `JOIN`. (23)
- **Connection pool:** hiring a new clerk for every customer is slow, so keep a few and reuse them. Too many clerks just bump into each other. (23)

**Recall**
- Which one really runs the query: `EXPLAIN` or `EXPLAIN ANALYZE`?
- What is the bookmark called, and what can't it do?

---

## Chapter 6: Two clerks, one register (transactions)

**The golden rule: nobody erases. To change a line, cross it out and write a new one.**

- That's **MVCC**. Someone reading the old line can carry on, so **readers and writers don't block each other**. (25)
- **ACID:** an order is written completely or not at all (**A**), it follows the shop's rules (**C**), clerks don't see each other's half-done work (**I**), and it survives a power cut (**D**). (24)
- **Isolation levels:** how often do you look at the register? (24)
  - **Read Committed:** you look again for **every question**. This is the default.
  - **Repeatable Read:** you take **one photo** at the start and use only that.
  - **Serializable:** it must turn out as if the clerks worked **one after another**.
- **The lost update:** two clerks both read "balance 100". Each adds 50 and writes 150. It should be 200. (26)
  - **`FOR UPDATE`:** put your **hand on the line**. The other clerk waits.
  - **Optimistic:** no hand. Before writing, check that nobody has changed it. If they have, start again.
  - **`SKIP LOCKED`:** "Someone's on that one, I'll take the next." Good for job queues.
- **Deadlock:** clerk 1 has page A and wants B. Clerk 2 has B and wants A. Both wait forever, so the manager sends one away to try again. The fix: **everyone picks up pages in the same order**. (27)

**Recall**
- Why don't readers block writers?
- Two webhooks add money to one wallet. What do you do?
- How do you prevent deadlocks?

---

## Chapter 7: The shop gets big (vacuum, caching, scaling)

All those crossed-out lines take up space.

- **VACUUM** is the cleaner who comes while the shop is **open**. She clears crossed-out lines so the space can be **reused**, but the register stays just as thick. **Autovacuum** means she comes by herself. (28)
- **VACUUM FULL** is **closing the shop** and copying everything into a new, thinner register. (28)
- **ANALYZE** cleans nothing. It updates Aman's **idea of what's in the shop**. (28)
- **Bloat:** one customer has been reading an old line for hours, so the cleaner can't clear it, or anything crossed out since. That's a transaction left open. (28)

People keep asking the same questions:

- **shared_buffers** is the register **pages left open on the desk**. It's pages, not answers. (29)
- **Redis** is the **whiteboard** with ready answers. Not on the board? Check the register, then write it up. If the price changes, update the register and **wipe the board**. (29)
- **Stampede:** the board gets wiped and 100 people rush to the register. Let **one** person go. (29)

Still too busy? (30)

1. **Read replica:** a photocopy of the register for people who only want to read. It can be slightly behind.
2. **Partitioning:** one register **per month**, in the same shop. To drop last year, throw those registers away.
3. **Sharding:** **shops in different cities**, each with its own customers. It's powerful, but a question about all customers means calling every shop. Do it last.

**Recall**
- Which one closes the shop: `VACUUM` or `VACUUM FULL`?
- What is on the desk, and what is on the whiteboard?
- Partitioning or sharding: which one is still a single shop?

---

## The story in 7 lines

1. Two golds, no silver: that's `RANK`.
2. One smudged name ruins `NOT IN`.
3. A view is a recipe. A materialized view is a photo.
4. A composite index is a phone book.
5. Keyset is a bookmark.
6. Nobody erases, and a hand on the line stops lost updates.
7. The cleaner works while the shop is open. `VACUUM FULL` closes it.

**In the interview:** use the story to remember, then say the technical line. Not "a hand on the page", but "I'd lock the row with `SELECT ... FOR UPDATE`."
