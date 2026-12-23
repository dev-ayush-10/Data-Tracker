# System Design: 20 MCQs (22-12-2026)

- One correct answer per question. Pick the **best** option.
- Write your letter after `Answer:`, and a few words after `Why:`.
- If you're guessing, write `guess` in `Why:`. A lucky guess is still a topic to revise.
- Target: about 25 minutes, no searching.

---

## Part 1: Web and networking basics

### Q1. Someone opens `https://short.ly/abc123`. What does DNS resolve?

- A) The full URL, including the path, to the original long URL
- B) The path `abc123` to its record in your database
- C) Only the domain `short.ly`, to an address for your backend
- D) The domain and path together, to one specific server

Answer:
Why:

### Q2. Your URL shortener must count every click. Which redirect fits, and why?

- A) 302, because browsers normally come back to your server each time
- B) 301, because browsers report cached redirects back to your server
- C) 301, because browsers are not allowed to cache it
- D) Either one, because browsers cache both in the same way

Answer:
Why:

### Q3. `LIMIT 20 OFFSET 1000000` is slow, even with an index on the sort column. Why?

- A) An index can't be used in a query that has `LIMIT`
- B) The database locks every row that it skips
- C) The client has to download the skipped rows
- D) The database still walks past the skipped rows and discards them

Answer:
Why:

### Q4. You are building live video calls. Which transport protocol fits best?

- A) TCP, because lost frames must be resent in order
- B) UDP, because a late packet is useless, so it's better to skip it
- C) UDP, because it guarantees order without a handshake
- D) TCP, because its headers are smaller than UDP's

Answer:
Why:

---

## Part 2: Payments and data

### Q5. A payment provider sends the same webhook twice. What stops a double credit most reliably?

- A) Check the wallet balance, and skip if it already looks right
- B) Save the event ID under a unique constraint, in the same transaction as the credit
- C) Keep the processed event IDs in a `Set` in the server's memory
- D) Return a 500 for the second one, so the provider stops sending

Answer:
Why:

### Q6. A wallet has 100. Two **different** webhooks (+50 and +30) arrive together. Both read 100, and the final balance is 130. What fixes this?

- A) Add an index on `wallet_id`
- B) Return the 200 response sooner
- C) Put a unique constraint on the event ID
- D) Lock the wallet row with `SELECT ... FOR UPDATE` before updating it

Answer:
Why:

### Q7. You have an index on `(user_id, created_at)`. Which query benefits the most?

- A) `WHERE created_at > '2026-12-01'`
- B) `WHERE user_id = 7 ORDER BY created_at DESC LIMIT 20`
- C) `WHERE status = 'paid'`
- D) `ORDER BY created_at DESC LIMIT 20`

Answer:
Why:

### Q8. Reads go to replicas. A user updates their name, refreshes, and sees the old one. A minute later it's correct. What is the likely cause and fix?

- A) The write was lost, so retry every write twice
- B) An index is missing, so add one on the name column
- C) The replica was behind, so read a user's own recent writes from the primary
- D) The shard key is wrong, so shard by name instead

Answer:
Why:

---

## Part 3: Caching

### Q9. In the **cache-aside** pattern, what happens on a cache miss?

- A) The app reads the database, saves the result in the cache, and returns it
- B) The cache itself reads the database, and then answers the app
- C) The app returns an empty result while a job fills the cache
- D) The app writes to the database first, and then to the cache

Answer:
Why:

### Q10. A very popular key expires, and 5,000 requests hit the database at once. What is the best fix?

- A) Give Redis more memory
- B) Remove the expiry from every key
- C) Let one request rebuild the value while the others wait or get the old one
- D) Add more app servers to handle the 5,000 requests

Answer:
Why:

### Q11. Redis goes down. How should a home screen API that uses it as a cache behave?

- A) Return a 500 until Redis is back
- B) Time out quickly and read from the source, with a limit on the load
- C) Keep retrying Redis inside the request until it answers
- D) Restart every app server to clear the bad connections

Answer:
Why:

---

## Part 4: Kafka and messaging

### Q12. All events for one user must be processed in order. What do you do?

- A) Use the user ID as the message key
- B) Add more consumers to the consumer group
- C) Add more partitions to the topic
- D) Add a timestamp, and send events to partitions round-robin

Answer:
Why:

### Q13. A topic has 6 partitions. One consumer group has 8 consumers. What happens?

- A) All 8 consumers split the partitions evenly
- B) Every consumer receives every message
- C) Kafka adds 2 more partitions automatically
- D) 6 consumers get one partition each, and 2 sit idle

Answer:
Why:

### Q14. Your service saves an order, then crashes before publishing the event to Kafka. Which design prevents the lost event?

- A) Publish to Kafka first, and then save the order
- B) Retry the publish from memory until it works
- C) Save the event to an outbox table in the same transaction, and publish it from there
- D) Wrap the publish in `try/catch`, and log the error

Answer:
Why:

### Q15. A consumer processes a message, then crashes **before** committing its offset. What happens next?

- A) The message is delivered again, so the consumer must be idempotent
- B) The message is lost, because it was already read once
- C) Kafka sees that it was processed, and skips it
- D) Kafka moves it to a dead-letter topic automatically

Answer:
Why:

---

## Part 5: Services, scaling and security

### Q16. In a microservices order flow, payment succeeds, but the stock service then fails to reserve the item. What does a **saga** do?

- A) Rolls back the payment service's committed transaction from the stock database
- B) Holds a database lock across both services until both succeed
- C) Runs a compensating action, such as refunding the payment
- D) Marks the order as complete, and fixes the stock later by hand

Answer:
Why:

### Q17. What is the strongest reason to use gRPC instead of REST/JSON between internal services?

- A) Any browser can call it directly, with no proxy
- B) It sends compact binary messages over HTTP/2, with a typed contract
- C) Its calls don't fail, so you don't need timeouts or retries
- D) Its messages are easier to read by eye when debugging

Answer:
Why:

### Q18. You run 3 servers behind a load balancer, with sessions in each server's memory. Users keep getting logged out. What is the best fix?

- A) Keep the sessions in a shared store, such as Redis
- B) Make the session timeout longer
- C) Give each server more memory
- D) Switch the load balancer to round-robin

Answer:
Why:

### Q19. Users need to download their private KYC documents from S3. What is the best approach?

- A) A public bucket, with file names that are hard to guess
- B) AWS keys in the frontend, so it can read the bucket
- C) Make the file public for a few minutes, and then private again
- D) The backend checks permission, then returns a short-lived presigned URL

Answer:
Why:

### Q20. A network failure splits your database nodes. For wallet balances, you choose **consistency** over availability. What does that mean during the split?

- A) Every node keeps answering, even with an old balance
- B) Every node accepts writes, and they are merged later
- C) Nothing changes, because you can have both during a split
- D) Nodes that can't confirm the latest balance refuse the request

Answer:
Why:

---

## After you finish

Score:      / 20

Topics to revise:
-
