# Event loop and thread pool: 10 MCQs (24-12-2026)

- One correct answer per question. Pick the **best** option.
- Write your letter after `Answer:` and **one line** after `Why:`, even when you're sure.
- If you're guessing, write `guess`. If you have no idea, write `idk`.
- Target: **6 minutes**. No searching, no running the code.

**Score: 8/10** (8 correct, 2 wrong). Revise: Q6, Q7, and the reason for Q9.

---

### Q1. A pool thread finishes reading a file for `fs.readFile`. Who runs your callback?

- A) The same pool thread that read the file
- B) The main thread
- C) A new thread made for the callback
- D) The operating system

Answer: B 
Why: callbakcs are executed on main thread 

**Result:** Correct  
**Correct answer:** B) The main thread  
**Explanation:** Pool threads only do the background work; your JavaScript callback always runs on the main thread.

### Q2. `big.txt` is a large file. What does this print?

```js
fs.readFile("big.txt", () => console.log("1"));
setTimeout(() => console.log("2"), 0);
process.nextTick(() => console.log("3"));
Promise.resolve().then(() => console.log("4"));
console.log("5");
```

- A) 5 4 3 2 1
- B) 5 3 4 1 2
- C) 1 5 3 4 2
- D) 5 3 4 2 1

Answer: 5 3 4 2 1  D
Why: correct event loop phase order 

**Result:** Correct  
**Correct answer:** D) 5 3 4 2 1  
**Explanation:** Synchronous code, `nextTick`, promise, timer, then the file callback once the big read finishes.  
**Your reason:** `nextTick` and promises are not event loop phases. They are queues that empty before the loop moves on.
 
### Q3. You start Node with `UV_THREADPOOL_SIZE=2` on an 8-core machine, then start 4 `crypto.pbkdf2` calls together. Each needs 1 second of work. When do they finish?

- A) 2 at about 1 second, 2 at about 2 seconds
- B) All 4 at about 1 second
- C) One every second, 4 seconds in total
- D) All 4 at about 4 seconds

Answer: A
Why:

**Result:** Correct  
**Correct answer:** A) 2 at about 1 second, 2 at about 2 seconds  
**Explanation:** 2 threads means 2 at a time, so the other 2 wait for a free thread; 8 cores don't change that.

### Q4. Which of these does **not** use the thread pool?

- A) `fs.readFile`
- B) `zlib.gzip` with a callback
- C) `setTimeout`
- D) `crypto.pbkdf2` with a callback

Answer: C
Why:

**Result:** Correct  
**Correct answer:** C) `setTimeout`  
**Explanation:** The event loop just checks whether the timer is due, so no thread is needed.

### Q5. The file is read in about 5 ms. When does `file` print?

```js
fs.readFile("small.txt", () => console.log("file"));

const start = Date.now();
while (Date.now() - start < 3000) {}
console.log("loop done");
```

- A) At about 5 ms, before `loop done`
- B) Never, because the loop cancels the read
- C) After about 3 seconds, after `loop done`
- D) At about 5 ms, while the loop is still running

Answer: C
Why:

**Result:** Correct  
**Correct answer:** C) After about 3 seconds, after `loop done`  
**Explanation:** The read finished early, but the callback needs the main thread, which is stuck in the loop for 3 seconds.

### Q6. An API route uses `fs.readFileSync` on a big file. What happens to other users during the read?

- A) They all wait, because the main thread is busy
- B) Nothing, because a pool thread does the read
- C) Only users asking for the same file wait
- D) Up to 4 users are served, and the rest wait

Answer: D
Why: 

**Result:** Wrong  
**Correct answer:** A) They all wait, because the main thread is busy  
**Explanation:** `Sync` means the main thread does the read itself; the pool of 4 isn't used, so nobody else is served.

### Q7. In which event loop phase does the `fs.readFile` callback run?

- A) Timers
- B) Check
- C) Close callbacks
- D) Poll

Answer: Check
Why:

**Result:** Wrong  
**Correct answer:** D) Poll  
**Explanation:** File and network callbacks run in the poll phase; the check phase runs only `setImmediate` callbacks.

### Q8. What do the three lines inside the callback print?

```js
fs.readFile("small.txt", () => {
  setTimeout(() => console.log("timeout"), 0);
  setImmediate(() => console.log("immediate"));
  process.nextTick(() => console.log("tick"));
});
```

- A) timeout, immediate, tick
- B) tick, immediate, timeout
- C) immediate, tick, timeout
- D) tick, timeout, immediate

Answer: B
Why:

**Result:** Correct  
**Correct answer:** B) tick, immediate, timeout  
**Explanation:** `nextTick` runs right after the callback, then the check phase (`setImmediate`), then timers on the next round.

### Q9. Your server waits on 1,000 slow PostgreSQL queries (using the `pg` library). Why doesn't this fill up the 4 pool threads?

- A) Node adds more pool threads when it needs them
- B) They are network calls, so the operating system watches the connections
- C) Each pool thread handles 250 queries
- D) Each query gets its own worker thread

Answer: B
Why: they dont use thread pool they use connection pooling

**Result:** Correct  
**Correct answer:** B) They are network calls, so the operating system watches the connections  
**Explanation:** They are network calls, so the operating system watches the connections and no pool thread is held.  
**Your reason:** Connection pooling is a different thing: it reuses database connections. It isn't why the threads stay free.

### Q10. At 9 AM many users log in, and each login runs async `bcrypt`. File reads become slow too, although the disk is fine. Why?

- A) `bcrypt` locks the files while it runs
- B) `bcrypt` clears the file cache
- C) File reads need the result of `bcrypt`
- D) Both use the same pool, so file reads wait for a free thread

Answer: D
Why: bpth are using a thread and users logging in are using threads at same time. instances of server must be increased 

**Result:** Correct  
**Correct answer:** D) Both use the same pool, so file reads wait for a free thread  
**Explanation:** `bcrypt` hashes keep all 4 pool threads busy, so file reads wait in the same queue.  
**Your reason:** Right idea. It's the `bcrypt` hashing that uses threads, not the users themselves. More instances help; so does a bigger `UV_THREADPOOL_SIZE` if there are spare CPU cores.
