# Node.js mock interview 1 (28-12-2026)

20 questions, 5 points each. About 4-year level. **In progress: 17 of 20 done. Continue from Q18.**

**How to review:** read the question, answer out loud, then check **Correct answer**. The **Say it** line is what to tell an interviewer.

| Q | Topic | Score |
|---|---|---|
| 1 | Thread pool and event loop lag | 1 / 5 |
| 2 | `Promise.race` timeout | 1 / 5 |
| 3 | Cluster vs worker threads | 2 / 5 |
| 4 | `exec` vs `spawn` | 2 / 5 |
| 5 | Express 4 async errors | 0 / 5 |
| 6 | Output: `await` and `nextTick` | 0 / 5 (skipped) |
| 7 | Output: EventEmitter and `await` | 0 / 5 (skipped) |
| 8 | Output: promise chain | 2 / 5 |
| 9 | Output: event loop phases | 4 / 5 |
| 10 | Output: `try/catch/finally` with `await` | 4 / 5 |
| 11 | Connection pool leak | 2 / 5 |
| 12 | Memory leak in a cache | 4 / 5 |
| 13 | 50,000 notifications at once | 3 / 5 |
| 14 | Race condition on stock | 3 / 5 |
| 15 | Backpressure in an export | 1 / 5 |
| 16 | Scaling to 5 servers | 3 / 5 |
| 17 | Flash sale | 3 / 5 |
| | **Total so far** | **35 / 85** |

---

## Section 1: Concepts

### Q1. Thread pool

Many users log in at once, and each login runs async `bcrypt`. Outgoing HTTPS calls become slow **to start**. Event loop lag is normal, and each call opens a new connection. Why?

- A) Each open socket holds a pool thread
- B) Async `bcrypt` still runs on the main thread
- C) The hostname lookup uses the thread pool, so it queues behind the hashing
- D) Node limits pending promises

**My answer:** B. Both the DNS lookup and `bcrypt` take up the main thread.

**Correct answer: C.** They do compete, but for the **thread pool** (4 threads by default), not the main thread. `bcrypt` keeps all 4 busy, so `dns.lookup()` waits.

- **Event loop lag** is how late the main thread is. A 100 ms timer that runs at 600 ms means 500 ms of lag. Here it's normal, so the main thread is fine.
- **Fix:** reuse connections (keep-alive agent), or raise `UV_THREADPOOL_SIZE` if there are spare CPU cores.

**Say it:** "Lag is normal, so the main thread isn't blocked. I'd suspect the thread pool, which `bcrypt` and `dns.lookup` share."

### Q2. Promise.race timeout

`Promise.race([runReportQuery(), rejectAfter(2000)])`. The query takes 30 seconds, so the timeout wins. What happens to the query?

- A) It's cancelled
- B) It keeps running, and if it fails later, Node crashes
- C) It's paused
- D) It keeps running and holds its connection, but its result is ignored

**My answer:** A.

**Correct answer: D.** `race` only picks a winner. Promises can't be cancelled, so the query keeps its connection for 30 seconds.

- **Not B:** `race` already handles that promise, so a later failure doesn't crash Node.
- **50 timeouts:** the queries still running use up the whole pool, so every other endpoint waits.
- **Fix:** also set a timeout in the database, such as `statement_timeout`.

**Say it:** "`race` limits how long the user waits, not how long the query runs."

### Q3. Cluster and a slow PDF

4 cluster workers. One endpoint does 3 seconds of JavaScript calculation. Sometimes `/health` takes 3 seconds. Why?

- A) All workers share one event loop
- B) Each has its own event loop, but `/health` sometimes lands on the busy worker
- C) The workers share memory and wait for a lock
- D) The primary process builds every response

**My answer:** B, with no full reason.

**Correct answer: B.** Each worker is a process with one main thread. While it calculates, it can't answer anything else. A load balancer can still pick the busy worker.

- **Fix:** move the calculation to a small pool of **worker threads**, or to a **job queue** if users can wait.
- **Cluster:** several processes, for more requests. **Worker threads:** several threads in one process, for heavy calculation.

**Say it:** "Cluster gives me more event loops, but heavy JavaScript still blocks the one it runs on."

### Q4. exec with large output

`exec` runs a tool that prints 50 MB, and it fails every time. Why?

- A) `exec` keeps all the output in memory and stops at a size limit
- B) It runs on a pool thread with a time limit
- C) It blocks the event loop
- D) It shares your app's V8 memory

**My answer:** A, with no reason.

**Correct answer: A.** The default limit (`maxBuffer`) is about 1 MB.

- **Use `spawn`:** it streams the output piece by piece.
- **Danger:** `exec` uses a shell. A file name like `report.csv; rm -rf /` runs a second command (**command injection**). `spawn('export-tool', ['--file', fileName])` uses no shell by default.
- **`fork`:** starts another Node.js process with a message channel.

**Say it:** "`exec` buffers and uses a shell. `spawn` streams and doesn't."

### Q5. Async errors in Express 4

An `async` route's database call rejects. There is an error middleware, and no `process.on` handlers. What happens?

- A) The error middleware sends a 500
- B) The request hangs, but the server carries on
- C) The middleware never sees it, and the process crashes
- D) The middleware is skipped because it's defined after the route

**My answer:** hadn't used error middleware before.

**Correct answer: C.** Express 4 ignores the promise your handler returns. Nobody handles the rejection, so Node crashes and every user is cut off.

An error middleware is one place to handle all errors. Express recognises it by its **4 parameters**:

```js
app.get('/orders/:id', async (req, res, next) => {
  try {
    res.json(await db.findOrder(req.params.id));
  } catch (err) {
    next(err);                       // sends it to the error middleware
  }
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Something went wrong' });
});
```

**Say it:** "Express 4 doesn't catch async errors, so I pass them to `next(err)`. Express 5 does it automatically."

---

## Section 2: Output

Node.js 22, CommonJS.

### Q6. await and nextTick

```js
async function load() {
  console.log('A');
  await null;
  console.log('B');
  process.nextTick(() => console.log('C'));
  await null;
  console.log('D');
}

console.log('E');
setTimeout(() => console.log('F'), 0);
load();
process.nextTick(() => console.log('G'));
Promise.resolve().then(() => console.log('H'));
console.log('I');
```

**My answer:** skipped.

**Correct answer: E A I G B H D C F**

- `E A I`: normal code. `load()` runs straight away until its first `await`.
- `G`: `nextTick`. Then the promises: `B H D`.
- `C`: added while promises were running, so it waits until the promise queue is empty.
- `F`: the timer is last.

### Q7. EventEmitter and await

```js
const EventEmitter = require('node:events');
const bus = new EventEmitter();
let count = 0;

bus.on('hit', () => { count++; console.log('first', count); });
bus.once('hit', async () => { await null; console.log('once', count); });

bus.emit('hit');
bus.emit('hit');
console.log('end', count);
```

**My answer:** skipped.

**Correct answer:** `first 1`, `first 2`, `end 2`, `once 2`

- `emit` runs listeners immediately. The `once` listener pauses at `await` and comes back after the normal code.
- It reads `count` when it **comes back**, so it prints 2.

**The rule:** `await` pauses this function, lets the normal code finish, then comes back.

### Q8. Promise chain

```js
Promise.reject(new Error('fail'))
  .then(() => console.log('A'))
  .catch(() => { console.log('B'); return 'ok'; })
  .then((value) => console.log('C', value))
  .finally(() => console.log('D'));
console.log('E');
```

**My answer:** E B D

**Correct answer:** `E`, `B`, `C ok`, `D`

- `A` is skipped, because the promise is already rejected.
- After `.catch`, **the chain is healthy again**. The next `.then` gets what `.catch` returned.
- To keep it failing, `throw` again inside `.catch`.

### Q9. Event loop phases

```js
const fs = require('node:fs');

fs.readFile(__filename, () => {
  setTimeout(() => console.log('A'), 0);
  setImmediate(() => {
    console.log('B');
    process.nextTick(() => console.log('C'));
    Promise.resolve().then(() => console.log('D'));
  });
  setImmediate(() => console.log('E'));
  console.log('F');
});
console.log('G');
```

**My answer:** G F B C D E A (correct)

**Correct answer: G F B C D E A**

- File callbacks run in the **poll** phase. The **check** phase (`setImmediate`) is next, and timers wait for the next round.
- After **every callback**, Node empties `nextTick`, then promises. So `C D` come before `E`.

### Q10. try, catch, finally

```js
async function run() {
  try {
    console.log('A');
    await Promise.reject(new Error('fail'));
    console.log('B');
  } catch (err) {
    console.log('C');
    return 'D';
  } finally {
    console.log('E');
  }
}
run().then((value) => console.log(value));
console.log('F');
```

**My answer:** F A C E D. `B` never prints, because the rejection goes to `catch`. `E` comes before `D`.

**Correct answer: A F C E D**

- Only `A` and `F` were swapped. **Calling an async function starts it right away**, and it pauses at the first `await`.
- `return 'D'` waits for `finally`, so `E` prints first.

---

## Section 3: Production scenarios

### Q11. Every request hangs after a few hours

The pool has 10 connections. CPU is low, the database is healthy, and a restart fixes it.

```js
const client = await pool.connect();
const { rows } = await client.query('SELECT * FROM users WHERE id = $1', [id]);
if (rows.length === 0) {
  return res.status(404).json({ error: 'Not found' });
}
client.release();
res.json(rows[0]);
```

**My answer (after a hint):** when a user isn't found, it returns before the release.

**Correct answer:** each "not found" request loses one connection for good. That takes hours to use up all 10, and then everyone waits.

- **For one query:** use `pool.query(...)`. It takes and releases a connection for you.
- **For a transaction:** use one client, and release it in `finally`, which also covers errors:

```js
const client = await pool.connect();
try {
  // BEGIN, queries, COMMIT (ROLLBACK on error)
} finally {
  client.release();
}
```

**Say it:** "I use `pool.query` for single queries. For transactions, I take one client and release it in `finally`."

### Q12. Memory grows for two days, then crashes

A `Map` caches search results, using the full URL as the key. The API runs on 4 instances.

**My answer:** the process memory fills up. The garbage collector can't clean it, because the data is still reachable. Use Redis instead.

**Correct answer:** right, plus two missing parts:

- **Why it never stops:** every different URL adds an entry, and nothing is removed.
- **Redis needs a TTL,** or the leak just moves there: `redis.set(key, value, { EX: 300 })`. Also set a memory limit and a policy such as `allkeys-lru`.
- The **database** is the source of truth. Redis is a temporary copy.

**Say it:** "It's an unbounded cache, so the GC can't free it. I'd use Redis with a TTL, and compare heap snapshots to confirm."

### Q13. 50,000 push notifications

```js
await Promise.all(users.map((user) => sendPush(user)));
```

Memory jumps, the provider returns 429s, the function throws, and nobody knows who got it.

**My answer:** too many API calls at once for a rate-limited server. Send in batches of 20. Use `allSettled` and a dead letter queue for the failures.

**Correct answer:** good base. The full version:

1. **Cause:** `map` calls `sendPush` 50,000 times straight away. `Promise.all` only waits. It doesn't limit anything.
2. **On one failure:** `Promise.all` rejects at once, but the others **keep running**, and you lose their results. That's why nobody knows who got it.
3. **Redesign:**
   - Put one message per user on a **queue** (Kafka, SQS, BullMQ), so a restart doesn't lose the rest.
   - Workers send a **limited number at a time**, matched to the provider's limit.
   - **Retry** 429s and network errors with a growing wait (exponential backoff). After a few tries, move them to the **dead letter queue**.
   - **Save the status per user**, and use a unique ID for each notification, to avoid most double sends after a retry.

**Say it:** "I'd queue one job per user, limit concurrency, retry with backoff, and send repeated failures to a dead letter queue."

---

### Q14. The last laddu box

Two customers buy the last box at the same moment, and both succeed. The code reads the stock, checks `stock > 0`, then writes `stock - 1`.

**My answer:** the main thread hands off database calls, so several run at once. Fix it with a script based on timestamps, or transactions. A `busy` variable fails because each instance has its own copy.

**Correct answer:** right about the overlap and the `busy` variable.

- Requests take turns at each `await`, so both read 1 before either writes. This is a **race condition**.
- Timestamps don't fix it. Check and subtract in one statement:

```sql
UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock > 0;
```

- If 0 rows changed, it's sold out. Put this and the order `INSERT` in one transaction.
- By default, **a transaction alone doesn't stop this**. You need the atomic `UPDATE`, or `SELECT ... FOR UPDATE`.

**Say it:** "It's a race between the read and the write. I'd use an atomic `UPDATE` and check how many rows changed."

### Q15. Huge CSV export

`res.write()` in a loop over 2 million rows. For customers on slow internet, server memory reaches 1 GB.

**My answer:** guesses. Orders are still held in memory.

**Correct answer:** the client receives slower than the server writes, so unsent rows collect in the **response stream's buffer**, in your process's memory.

- `write()` returning `false` means the buffer has reached its limit (`highWaterMark`). The data is still accepted, but you should stop until the `drain` event. This is **backpressure**.
- If the customer disconnects, stop reading and release the database connection.
- `pipeline` does all of this. Wrap it in `try/catch`:

```js
const { pipeline } = require('node:stream/promises');

async function* csvLines() {
  for await (const order of readOrdersFromDb()) yield toCsvLine(order);
}
await pipeline(csvLines(), res);
```

**Say it:** "`write()` returning `false` is backpressure. I use `pipeline`, which handles it and cleans up if the client disconnects."

---

## Section 4: System design

### Q16. From 1 server to 5

Sessions are in memory and photos are on the server's own disk. Then the database becomes slow.

**My answer:** move sessions to Redis or the database. Bigger Postgres server, and remove unused indexes. Add timestamped logs to find the slow step.

**Correct answer:**

1. Sessions to **Redis**, and photos to **S3** (I missed the photos). The API must be **stateless**.
2. In order: fix slow queries and add missing indexes, cache menus in Redis, check the total connections (5 copies × pool size), then a bigger server and read replicas.
3. Measuring each step is right. Tools: tracing, p95 latency in Grafana, `pg_stat_statements`, `EXPLAIN ANALYZE`.

**Say it:** "Make it stateless, measure, fix slow queries, cache reads, and only then scale the database."

### Q17. Flash sale: 10,000 orders in one second

5 copies with 20 connections each. Each order holds one connection for about 2 seconds while it calls a payment API.

**My answer:** the database returns "too many requests". Use a waiting room. Track the request ID, and answer "already processed" for repeats.

**Correct answer:**

1. The **pools run out first**: 100 connections, 2 seconds each, is about 50 orders per second. 10,000 orders take about 200 seconds, so most time out.
2. Reserve the stock in a short transaction and save the order as `pending`. Queue the payment and return **202** with an order ID. Workers take the payment, and the page checks the status.
3. **Idempotency key:** created by the browser, the same for both clicks. Save it first with a **unique constraint**, because both clicks can arrive before either succeeds.

**Say it:** "I never hold a database connection while waiting for an outside API."

### Q18. Distributed rate limiter (not answered yet)

100 requests per minute per user. 5 API copies share one Redis.

```js
async function isAllowed(userId) {
  const key = `rate:${userId}`;
  const count = Number(await redis.get(key)) || 0;
  if (count >= 100) return false;
  await redis.incr(key);
  await redis.expire(key, 60);
  return true;
}
```

1. A user at 99 sends 20 requests at once, and all are allowed. Why?
2. A user sends 1 request per second and is blocked after 100 seconds. Why?
3. How would you fix both? If Redis goes down, do you allow everyone or block everyone?

**My answer:**

---

## Revise first

- [ ] Thread pool vs main thread, and event loop lag (Q1)
- [ ] `Promise.race` and `Promise.all` don't stop the other work (Q2, Q13)
- [ ] Worker threads vs cluster (Q3)
- [ ] `exec` vs `spawn` (Q4)
- [ ] Express error middleware and `next(err)` (Q5)
- [ ] `await` in output questions (Q6, Q7, Q10)
- [ ] Release the client in `finally` (Q11)
- [ ] Atomic `UPDATE` for race conditions (Q14)
- [ ] Backpressure: `false`, `drain`, `pipeline` (Q15)
- [ ] Never hold a connection during an outside call (Q17)
