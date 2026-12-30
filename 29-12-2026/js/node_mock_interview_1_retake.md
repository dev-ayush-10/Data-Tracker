# Node.js mock interview 1, retake (29-12-2026)

Second attempt at [mock interview 1](../../28-12-2026/js/node_mock_interview_1.md). The options are in a different order. Q1 to Q7 are done. Continue from Q8.

**How to review:** answer out loud, then check **Correct answer**. The **Say it** line is what to tell an interviewer.

---

### Q1. Thread pool

Many users log in at once, and each login runs async `bcrypt`. Outgoing HTTPS calls become slow **to start**. Event loop lag is normal, and each call opens a new connection. Why?

- A) Node limits how many promises can be pending
- B) The hostname lookup uses the thread pool, so it waits behind the hashing
- C) Async `bcrypt` still runs on the main thread
- D) Each open socket holds a pool thread

**My answer:** C.

**Correct answer: B.** Async `bcrypt` runs on the thread pool, which has 4 threads by default. `dns.lookup()` uses the same pool, so it waits.

- **Why not C:** if the main thread were busy, event loop lag would be high.
- **Fix:** reuse connections with a keep-alive agent, or raise `UV_THREADPOOL_SIZE` if there are spare CPU cores.

**Say it:** "Lag is normal, so the main thread is free. I'd suspect the thread pool, which `bcrypt` and `dns.lookup` share."

### Q2. Promise.race timeout

```js
const result = await Promise.race([
  runReportQuery(),      // takes 30 seconds
  rejectAfter(2000),     // rejects after 2 seconds
]);
```

What happens to the query after the timeout wins? The pool has 10 connections. What happens to other endpoints if 50 users hit this?

- A) It keeps running and holds its connection, but its result is ignored
- B) It's paused
- C) It's cancelled
- D) It keeps running, and if it fails later, Node crashes

**My answer:** A. `race` takes the first settled promise, so the other goes unhandled, but the query still runs. The rest get an error like "db not responding".

**Correct answer: A.**

- The query's promise is **not** unhandled. `race` attaches handlers to every promise, so a later failure doesn't crash Node.
- The first 10 queries hold all 10 connections, so other requests **wait for a free connection**. The database itself may be healthy.
- **Fix:** also set a limit in the database, such as `statement_timeout`.

**Say it:** "`race` limits how long the user waits, not how long the query runs."

### Q3. Cluster and a slow PDF

4 cluster workers. One endpoint does 3 seconds of JavaScript calculation. Sometimes `/health` also takes 3 seconds. Why, and how do you fix it?

- A) The workers share memory and wait for a lock
- B) The primary process builds every response
- C) All workers share one event loop
- D) Each has its own event loop, but `/health` sometimes lands on the busy worker

**My answer:** D. If the request lands on a free worker, it's fast. If it lands on the busy one, it takes up to 3 seconds more.

**Correct answer: D.**

- **Fix:** move the calculation to a small pool of **worker threads**, or to a job queue with a separate process.
- **More cluster workers isn't a full fix.** It only lowers the chance of hitting a busy one.

| | Cluster | Worker threads |
|---|---|---|
| What it is | Several processes | Several threads in one process |
| Good for | Handling more requests | Heavy calculation |

**Say it:** "Cluster gives me more event loops, but heavy JavaScript still blocks the one it runs on."

### Q4. exec with large output

`exec` runs a tool that prints 50 MB, and it fails every time for large exports. Why? What would you use instead? What could go wrong if `fileName` comes from the user?

- A) It runs on a pool thread with a time limit
- B) The child process shares the app's V8 memory
- C) `exec` keeps all the output in memory and stops at a size limit
- D) It blocks the event loop until the system kills it

**My answer:** B. Handle the data as a stream with `fs.createWriteStream`. Unsanitised input is dangerous when a shell command is run.

**Correct answer: C.** `exec` collects all the output and stops at `maxBuffer`, about 1 MB by default. A child process has its own memory.

- **Use `spawn`**, which gives the output piece by piece as `child.stdout`. `createWriteStream` only writes the file.
- The security problem is called **command injection**. `spawn` uses no shell by default.

```js
const child = spawn('export-tool', ['--file', fileName]);
await pipeline(child.stdout, fs.createWriteStream('out.csv'));
```

**Say it:** "`exec` uses a shell and buffers all the output, up to a limit. `spawn` streams it and uses no shell by default."

### Q5. Express 4 async errors

```js
app.get('/orders/:id', async (req, res) => {
  const order = await db.findOrder(req.params.id);   // this rejects
  res.json(order);
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Something went wrong' });
});
```

Express 4, Node.js 22, no `process.on(...)` handlers. What happens?

- A) The request hangs, but the server carries on
- B) The error middleware never sees the error, and the process crashes
- C) The error middleware catches it and sends a 500
- D) The error middleware is skipped because it comes after the route

**My answer:** C. Add `try/catch`. Express knows it's an error middleware from its 4 arguments.

**Correct answer: B.** Express 4 ignores the promise an async handler returns. Nobody handles the rejection, so Node crashes.

- `try/catch` is right, but the `catch` must call `next(err)`.
- 4 arguments is right.
- Express 5 forwards async errors by itself, so C would be correct there.

**Say it:** "Express 4 doesn't catch async errors, so I pass them to `next(err)`. Express 5 forwards them for me."

### Q6. Output: await and nextTick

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

**My answer:** E A I G H F B D C. `nextTick` runs when the sync code is done.

**Correct answer: E A I G B H D C F** (CommonJS)

| Step | Prints | Added to a queue |
|---|---|---|
| Normal code | E A I | timer `F`, promise `B`, nextTick `G`, promise `H` |
| `nextTick` queue | G | |
| Promise queue | B H D | `C` to nextTick and `D` to promises, both while `B` runs |
| `nextTick` queue | C | |
| Timers | F | |

**Say it:** "Normal code first, then `nextTick`, then all the promises, then timers. A `nextTick` added inside a promise callback waits until the promise queue is empty."

### Q7. Output: EventEmitter and await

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

**My answer:** first 1, end, once 1, first 2. `emit` runs the listeners immediately. It prints 1 because the value of `count` persists.

**Correct answer:** first 1, first 2, end 2, once 2

- `emit` does run the listeners immediately. That part was right.
- The `once` listener starts in the first `emit` but pauses at `await`. All the normal code finishes before it comes back.
- It reads `count` when the log line runs, and by then it's 2. To print 1, save it before the `await`.

**Say it:** "`await` pauses only this function, and the normal code finishes first. When it comes back, it reads the current value of the variable."

---

## To practise

- `await` and log order
- Cluster vs worker threads
- Q8 onwards
