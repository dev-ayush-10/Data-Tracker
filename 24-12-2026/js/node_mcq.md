# Node.js: 20 MCQs (24-12-2026)

- One correct answer per question. Pick the **best** option.
- Write your letter after `Answer:` and **one line** after `Why:`.
- If you're guessing, write `guess` in `Why:`. If you have no idea, write `idk`.
- Target: **10 minutes**, about 30 seconds each. No searching, no running the code.
- All code is CommonJS (`require`), on a current Node version.

**Score: 15/20** (15 correct, 3 wrong, 2 idk). Revise: Q7, Q9, Q12, Q14, Q15.

Started at:
Finished at:

---

## Part 1: Event loop

### Q1. What does this print?

```js
console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve().then(() => console.log("C"));
process.nextTick(() => console.log("D"));
console.log("E");
```

- A) A E C D B
- B) A E D C B
- C) A D C E B
- D) A E B D C

Answer: B
Why: first sync code then microtask next tick then promise finally timer phase of event loop

**Result:** Correct  
**Correct answer:** B) A E D C B  
**Explanation:** Synchronous code runs first, then `nextTick`, then promises, then timers.

### Q2. Both timers are set inside a file-read callback. What prints first?

```js
fs.readFile(__filename, () => {
  setTimeout(() => console.log("timeout"), 0);
  setImmediate(() => console.log("immediate"));
});
```

- A) `timeout`, always
- B) It changes from run to run
- C) Both print in the same phase, in the order written
- D) `immediate`, always

Answer: D
Why: in callback of io check phase callback of immediate is alway executed first

**Result:** Correct  
**Correct answer:** D) `immediate`, always  
**Explanation:** After the file callback, the loop reaches the check phase (`setImmediate`) before it gets back to timers.

### Q3. Which of these stops your server from answering other users while it runs?

- A) `JSON.parse` on a 200 MB string
- B) A PostgreSQL query that takes 5 seconds
- C) `await` on a slow third-party API
- D) `fs.promises.readFile` on a large file

Answer:  A
Why: sync process

**Result:** Correct  
**Correct answer:** A) `JSON.parse` on a 200 MB string  
**Explanation:** `JSON.parse` is synchronous JavaScript on the main thread; the other three only wait, so the loop stays free.

### Q4. Which of these runs on the libuv thread pool?

- A) An incoming HTTP request
- B) A `setTimeout` callback
- C) `crypto.pbkdf2` with a callback
- D) A `.then()` callback

Answer: C
Why:

**Result:** Correct  
**Correct answer:** C) `crypto.pbkdf2` with a callback  
**Explanation:** The pool handles crypto, file system, `dns.lookup` and zlib work; network requests use the operating system instead.

### Q5. Default settings, a machine with 8 cores. You start 5 `crypto.pbkdf2` calls together, and each needs 1 second of work. When do they finish?

- A) All 5 at about 1 second
- B) 4 at about 1 second, the last at about 2 seconds
- C) One every second, 5 seconds in total
- D) All 5 at about 5 seconds

Answer: B
Why: default pool size 4

**Result:** Correct  
**Correct answer:** B) 4 at about 1 second, the last at about 2 seconds  
**Explanation:** The pool has 4 threads by default, so the fifth call waits for a free one, even with 8 cores.

---

## Part 2: Async code

### Q6. What does this print? (`wait` returns a promise that resolves after the given ms)

```js
async function run() {
  [1, 2].forEach(async (n) => {
    await wait(100);
    console.log(n);
  });
  console.log("done");
}
run();
```

- A) 1 2 done
- B) 1 done 2
- C) Only done
- D) done 1 2

Answer: D
Why:

**Result:** Correct  
**Correct answer:** D) done 1 2  
**Explanation:** `forEach` ignores the promises its callback returns, so `done` prints first; use `for...of` with `await` to wait.

### Q7. You pass 3 API calls to `Promise.all` and the second one fails. What happens?

- A) It rejects at once, and the other two calls keep running
- B) It rejects at once, and the other two calls are cancelled
- C) It waits for all three, then rejects
- D) It resolves, with `undefined` in the second place

Answer: B
Why:

**Result:** Wrong  
**Correct answer:** A) It rejects at once, and the other two calls keep running  
**Explanation:** `Promise.all` rejects at the first failure, but promises can't be cancelled, so the other calls still finish (stopping them needs `AbortController`).

### Q8. `getUser()` and `getOrders()` don't depend on each other, and each takes 1 second. What is the best change?

```js
const user = await getUser();
const orders = await getOrders();
```

- A) None, because `await` already runs them together
- B) Move both into a worker thread
- C) `await Promise.all([getUser(), getOrders()])`, about 1 second in total
- D) Remove both `await`s, so the values arrive instantly

Answer: C
Why:

**Result:** Correct  
**Correct answer:** C) `await Promise.all([getUser(), getOrders()])`, about 1 second in total  
**Explanation:** Both calls start together, so the total is the slower one (1 second), not the sum (2 seconds).

### Q9. `saveOrder()` returns a promise that rejects. What happens in `create`?

```js
async function create() {
  try {
    return saveOrder();
  } catch (err) {
    console.log("caught");
  }
} 
```

- A) `caught` is not printed, and the caller gets the rejection
- B) `caught` is printed, and the caller gets `undefined`
- C) `caught` is printed, and the caller also gets the rejection
- D) The error disappears silently

Answer: B
Why:

**Result:** Wrong  
**Correct answer:** A) `caught` is not printed, and the caller gets the rejection  
**Explanation:** Without `await`, the promise leaves the `try` before it rejects, so `catch` never sees it; `return await saveOrder()` would catch it.

### Q10. A promise rejects and nothing handles it. What does Node do by default?

- A) Ends the process with an error
- B) Prints a warning and carries on
- C) Ignores it
- D) Runs the promise again

Answer: A
Why:

**Result:** Correct  
**Correct answer:** A) Ends the process with an error  
**Explanation:** Since Node 15, an unhandled rejection ends the process with exit code 1.

---

## Part 3: Streams and events

### Q11. Users download a 2 GB file from your API. What is the best approach?

- A) `readFile`, then `res.send`
- B) `readFileSync`, so the file is ready before you reply
- C) `pipeline(fs.createReadStream(path), res, callback)`
- D) Convert it to base64 and send it as JSON

Answer: C
Why: 

**Result:** Correct  
**Correct answer:** C) `pipeline(fs.createReadStream(path), res, callback)`  
**Explanation:** A stream sends the file in small chunks, so memory stays low, and `pipeline` handles errors and cleanup.

### Q12. `writable.write(chunk)` returns `false`. What should you do?

- A) Pause, and continue after the `drain` event
- B) Send the same chunk again, because it was lost
- C) Close the stream, because it has failed
- D) Nothing, because the return value only matters for debugging

Answer: idk
Why:

**Result:** To revise  
**Correct answer:** A) Pause, and continue after the `drain` event  
**Explanation:** `false` means the buffer is full (backpressure): the chunk was accepted, but wait for `drain` or memory keeps growing.

### Q13. An EventEmitter emits `"error"` and nobody is listening for it. What happens?

- A) Nothing
- B) A warning is printed
- C) The event waits until a listener is added
- D) The error is thrown, which can crash the process

Answer: D
Why:

**Result:** Correct  
**Correct answer:** D) The error is thrown, which can crash the process  
**Explanation:** `error` is a special event: with no listener, Node throws it.

### Q14. What does this print?

```js
const e = new EventEmitter();
e.on("hi", () => console.log("2"));
console.log("1");
e.emit("hi");
console.log("3");
```

- A) 1 3 2
- B) 1 2 3
- C) 2 1 3
- D) The order can change

Answer: A
Why:

**Result:** Wrong  
**Correct answer:** B) 1 2 3  
**Explanation:** `emit` is synchronous: it runs every listener right there, before moving to the next line.

---

## Part 4: Modules and scaling

### Q15. What does `main.js` print?

```js
// counter.js
let count = 0;
module.exports = { add: () => ++count };

// main.js
const a = require("./counter");
const b = require("./counter");
a.add();
console.log(b.add());
```

- A) 0
- B) 1
- C) 2
- D) An error, because the module is loaded twice

Answer: idk
Why:

**Result:** To revise  
**Correct answer:** C) 2  
**Explanation:** Node caches a module after the first `require`, so `a` and `b` are the same object sharing one `count` (1, then 2).

### Q16. One endpoint does 3 seconds of pure JavaScript calculation. How do you keep the API responsive?

- A) Mark the function `async`
- B) Wrap it in `new Promise(...)`
- C) Increase `UV_THREADPOOL_SIZE`
- D) Run it in a worker thread

Answer: D
Why:

**Result:** Correct  
**Correct answer:** D) Run it in a worker thread  
**Explanation:** Only another thread takes the calculation off the main thread; `async` and `new Promise` still run it there.

### Q17. You keep login sessions in a plain object, then switch to `cluster` with 4 workers. Users are randomly logged out. Why?

- A) The workers overwrite each other's object
- B) Each worker has its own memory, so the session exists in only one
- C) Cluster clears memory after every request
- D) Cluster doesn't support cookies

Answer: B
Why: shared memory session should be used

**Result:** Correct  
**Correct answer:** B) Each worker has its own memory, so the session exists in only one  
**Explanation:** Workers are separate processes with separate memory, so keep sessions in a shared store such as Redis.

---

## Part 5: Production

### Q18. How does Express recognise an error-handling middleware?

- A) It is named `errorHandler`
- B) It is registered first
- C) It calls `next(err)`
- D) It has four parameters: `(err, req, res, next)`

Answer: D
Why:

**Result:** Correct  
**Correct answer:** D) It has four parameters: `(err, req, res, next)`  
**Explanation:** Express counts the parameters: exactly four marks an error handler, so keep `next` even if you don't use it.

### Q19. Memory rises steadily for days until the process crashes. Which is the most likely cause?

- A) Too many `const` variables inside functions
- B) A module-level `Map` used as a cache, with nothing ever removed
- C) Using `async/await` instead of callbacks
- D) Running too many short database queries

Answer: B
Why: in memory of server maybe full thus causing crash

**Result:** Correct  
**Correct answer:** B) A module-level `Map` used as a cache, with nothing ever removed  
**Explanation:** The module-level `Map` keeps a reference to every entry, so garbage collection can't free them; add a size limit or expiry.

### Q20. Your container gets `SIGTERM` during a deploy. What is the right order?

- A) Call `process.exit(0)` straight away
- B) Close the database, then finish the open requests, then exit
- C) Stop taking new requests, finish the open ones, close the database, exit
- D) Ignore it, because the platform waits until you are done

Answer: C
Why: safe handling of connection close is must before killling and restarting server

**Result:** Correct  
**Correct answer:** C) Stop taking new requests, finish the open ones, close the database, exit  
**Explanation:** Open requests still need the database, so finish them before closing it.
