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

Answer: C 
Why: DNS resolves only the base url not sub urls

### Q2. Your URL shortener must count every click. Which redirect fits, and why?

- A) 302, because browsers normally come back to your server each time
- B) 301, because browsers report cached redirects back to your server
- C) 301, because browsers are not allowed to cache it
- D) Either one, because browsers cache both in the same way

Answer: idk
Why: idk

### Q3. `LIMIT 20 OFFSET 1000000` is slow, even with an index on the sort column. Why?

- A) An index can't be used in a query that has `LIMIT`
- B) The database locks every row that it skips
- C) The client has to download the skipped rows
- D) The database still walks past the skipped rows and discards them

Answer: D
Why: a better apporach would be to keep track of last fetched index 

### Q4. You are building live video calls. Which transport protocol fits best?

- A) TCP, because lost frames must be resent in order
- B) UDP, because a late packet is useless, so it's better to skip it
- C) UDP, because it guarantees order without a handshake
- D) TCP, because its headers are smaller than UDP's

Answer: B
Why: UDP ensures faster communication and skipping data packets is acceptable here

---

## Part 2: Payments and data

### Q5. A payment provider sends the same webhook twice. What stops a double credit most reliably?

- A) Check the wallet balance, and skip if it already looks right
- B) Save the event ID under a unique constraint, in the same transaction as the credit
- C) Keep the processed event IDs in a `Set` in the server's memory
- D) Return a 500 for the second one, so the provider stops sending

Answer: B
Why: idempotency can be achieved this way first one credits subsequent ones give already processed

### Q6. A wallet has 100. Two **different** webhooks (+50 and +30) arrive together. Both read 100, and the final balance is 130. What fixes this?

- A) Add an index on `wallet_id`
- B) Return the 200 response sooner
- C) Put a unique constraint on the event ID
- D) Lock the wallet row with `SELECT ... FOR UPDATE` before updating it

Answer: C
Why: idempotency using this unique constraint

### Q7. You have an index on `(user_id, created_at)`. Which query benefits the most?

- A) `WHERE created_at > '2026-12-01'`
- B) `WHERE user_id = 7 ORDER BY created_at DESC LIMIT 20`
- C) `WHERE status = 'paid'`
- D) `ORDER BY created_at DESC LIMIT 20`

Answer: B 
Why: both indices are used in this 

### Q8. Reads go to replicas. A user updates their name, refreshes, and sees the old one. A minute later it's correct. What is the likely cause and fix?

- A) The write was lost, so retry every write twice
- B) An index is missing, so add one on the name column
- C) The replica was behind, so read a user's own recent writes from the primary
- D) The shard key is wrong, so shard by name instead

Answer: C
Why: sync between read and write replicas take time

---

## Part 3: Caching

### Q9. In the **cache-aside** pattern, what happens on a cache miss?

- A) The app reads the database, saves the result in the cache, and returns it
- B) The cache itself reads the database, and then answers the app
- C) The app returns an empty result while a job fills the cache
- D) The app writes to the database first, and then to the cache

Answer: D
Why:  

### Q10. A very popular key expires, and 5,000 requests hit the database at once. What is the best fix?

- A) Give Redis more memory
- B) Remove the expiry from every key
- C) Let one request rebuild the value while the others wait or get the old one
- D) Add more app servers to handle the 5,000 requests

Answer:C
Why: the first call that goes to db should also write it in redis so subsequent calls fetch from redis

### Q11. Redis goes down. How should a home screen API that uses it as a cache behave?

- A) Return a 500 until Redis is back
- B) Time out quickly and read from the source, with a limit on the load
- C) Keep retrying Redis inside the request until it answers
- D) Restart every app server to clear the bad connections

Answer:B
Why: limit on load beause too many calls might spike db and fail it.

---

## Part 4: Kafka and messaging

### Q12. All events for one user must be processed in order. What do you do?

- A) Use the user ID as the message key
- B) Add more consumers to the consumer group
- C) Add more partitions to the topic
- D) Add a timestamp, and send events to partitions round-robin
 
Answer: D
Why: data in same partitiion is consumed in order

### Q13. A topic has 6 partitions. One consumer group has 8 consumers. What happens?

- A) All 8 consumers split the partitions evenly
- B) Every consumer receives every message
- C) Kafka adds 2 more partitions automatically
- D) 6 consumers get one partition each, and 2 sit idle

Answer: D
Why: one partition is consumed by one consumer grp

### Q14. Your service saves an order, then crashes before publishing the event to Kafka. Which design prevents the lost event?

- A) Publish to Kafka first, and then save the order
- B) Retry the publish from memory until it works
- C) Save the event to an outbox table in the same transaction, and publish it from there
- D) Wrap the publish in `try/catch`, and log the error

Answer: C
Why: 

### Q15. A consumer processes a message, then crashes **before** committing its offset. What happens next?

- A) The message is delivered again, so the consumer must be idempotent
- B) The message is lost, because it was already read once
- C) Kafka sees that it was processed, and skips it
- D) Kafka moves it to a dead-letter topic automatically

Answer: A
Why: kafka resets 

---

## Part 5: Services, scaling and security

### Q16. In a microservices order flow, payment succeeds, but the stock service then fails to reserve the item. What does a **saga** do?

- A) Rolls back the payment service's committed transaction from the stock database
- B) Holds a database lock across both services until both succeed
- C) Runs a compensating action, such as refunding the payment
- D) Marks the order as complete, and fixes the stock later by hand

Answer:  A
Why: compensating transaction to undo the work of failed reserve.

### Q17. What is the strongest reason to use gRPC instead of REST/JSON between internal services?

- A) Any browser can call it directly, with no proxy
- B) It sends compact binary messages over HTTP/2, with a typed contract
- C) Its calls don't fail, so you don't need timeouts or retries
- D) Its messages are easier to read by eye when debugging

Answer: B
Why: the proto file already has the details of keys so only values are being transmitted over the network call thus making the encoded payload lighter.

### Q18. You run 3 servers behind a load balancer, with sessions in each server's memory. Users keep getting logged out. What is the best fix?

- A) Keep the sessions in a shared store, such as Redis
- B) Make the session timeout longer
- C) Give each server more memory
- D) Switch the load balancer to round-robin

Answer: A
Why: consistent data can be retrieved only if there is a shared storage either redis or db 

### Q19. Users need to download their private KYC documents from S3. What is the best approach?

- A) A public bucket, with file names that are hard to guess
- B) AWS keys in the frontend, so it can read the bucket
- C) Make the file public for a few minutes, and then private again
- D) The backend checks permission, then returns a short-lived presigned URL

Answer:  D
Why:  presigned url with a ttl on how long the  url will be accessible and after that resource expired. others are not safe enough A B and C is just too much work .

### Q20. A network failure splits your database nodes. For wallet balances, you choose **consistency** over availability. What does that mean during the split?

- A) Every node keeps answering, even with an old balance
- B) Every node accepts writes, and they are merged later
- C) Nothing changes, because you can have both during a split
- D) Nodes that can't confirm the latest balance refuse the request

Answer:D
Why: because we are compromising over availability so downtime is acceptable but the responses should be consitent 

---

## Review (23-12-2026)

Score: **15 / 20**

### The five I missed

| Q | My answer | Correct | Why |
|---|---|---|---|
| 2. Count every click | idk | **A** (302) | Browsers can cache a 301 and skip the server next time, so clicks get missed. A 302 normally comes back each time. |
| 6. Two different webhooks | C | **D** (lock the row) | The events have different IDs, so a unique constraint lets both through. Both read 100, and one update overwrites the other. |
| 9. Cache-aside miss | D | **A** | On a miss: read the DB, save it to the cache, return it. D describes a write (write-through). |
| 12. Kafka ordering | D | **A** (user ID as key) | Order holds only within a partition. The same key always goes to the same partition. Round-robin spreads one user across partitions. |
| 16. Saga | A | **C** (refund) | A saga undoes the step that succeeded (the payment) with a new action. A committed transaction in another service can't be rolled back. |

### Learn first: Q5 vs Q6

- **The same event twice:** a unique event ID stops it.
- **Two different events at once:** a row lock (`SELECT ... FOR UPDATE`) stops one overwriting the other.
- A payment webhook needs **both**.

### Right answers, better reasons

- **Q7:** it is one index on two columns, not two indexes. It finds the user first, and that user's rows are already sorted by date.
- **Q13:** each partition goes to one consumer **within a group**. Another group can read the same partition.
- **Q14:** the order and the event are saved in one transaction, so you can't have one without the other. A separate process then publishes the event.
- **Q15:** Kafka doesn't reset. The consumer restarts from the last committed offset, so it gets that message again.

### Revise

Explain each one out loud in about 30 seconds, without looking.

- [ ] Q6: two different webhooks at the same time
- [ ] Q9: cache-aside, on a miss
- [ ] Q12: keeping one user's Kafka events in order
- [ ] Q16: what a saga does when a later step fails
- [ ] Q2: 301 vs 302
