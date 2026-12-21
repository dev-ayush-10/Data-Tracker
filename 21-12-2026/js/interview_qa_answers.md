# Interview Script: Questions & Answers

How to use this: the **Say** part is what you speak, short and confident. Code is what you write on screen.
**[fill in]** = only you know this; answer it honestly before the interview.
Section 1 builds on `resume_interview_prep.md` (same folder). A simpler-language copy is in `interview_qa_answers_easy.md`.

---

## 1. General & Project Experience

### Self-introduction (30–60 sec)

> "Hi, I'm Ayush. I'm a Senior Software Engineer at Appinventiv with almost 5 years of experience, mainly backend: Node.js and TypeScript, microservices on AWS, for fintech and telecom products.
> Right now I work on *Exchange*, a fractional real-estate trading platform. I own the payment webhooks that move money in user wallets, I led our migration from Neo4j to PostgreSQL, which cut API response times to a third, and I built security features like passkey login and audit logging.
> Before that I worked on *UChat*, a telecom app with about a million users, where I helped split a Node monolith into microservices using gRPC and Kafka, and cut home-screen load time from 15 seconds to about 1 second with Redis caching.
> I was promoted to senior this April. I'm now looking for [fill in: bigger scale / product ownership / …]."

Practise it out loud with a timer. Don't list every technology.

### Project walkthrough

Use this order: **what the product is → architecture → my part → one hard problem I solved → result**.

- **Exchange (current):** product → assets onboarded, valued and checked (AI document extraction) → listed → users buy fractions → money moves through wallets via payment-provider webhooks.
  - Architecture: Node/TS services, PostgreSQL, S3, [fill in: queue? framework?].
  - Hard problems to pick from: webhook idempotency, or the Neo4j → Postgres migration.
- **UChat (previous Node project):** monolith → 6 microservices (gRPC for sync calls, Kafka for events), on-prem → AWS, Redis cache 15s → 1s.

Full details and follow-up questions: `resume_interview_prep.md` sections 2–3.

### Deployment workflow: how do you use AWS? Do you deploy yourself?

Answer **honestly**. Pick the version that's true:

> "We use GitLab CI/CD. On merge, the pipeline runs lint and tests, builds a Docker image, and deploys to [fill in: EC2 / ECS / EKS / Lambda]. Infra setup like VPCs and IAM is owned by [fill in: our DevOps team / us]. On Exchange I handled the **production releases**: coordinating the release, running DB migrations, verifying after deploy, and rolling back if needed.
> AWS services I use directly in code: **S3** (private buckets + presigned URLs), **Lambda** (event-driven jobs), **SNS/SES** (notifications and email), **Cognito** (auth on UChat)."

If a DevOps team owns the infra, say so. Then show you understand it: "I know what the pipeline does and I can debug a failed deploy."

---

## 2. JavaScript Fundamentals

### Hoisting

**Say:** Before running code, JS does a *creation phase* where it sets up memory for declarations in each scope. That's why declarations behave as if they were "moved to the top". Only the **declaration** is hoisted, not the assignment.
- `var` → hoisted and initialised to `undefined`
- `let` / `const` / `class` → hoisted but **not initialised** (TDZ)
- function declarations → hoisted **completely** (you can call them before the line)

```js
console.log(a);      // undefined
var a = 5;

sayHi();             // "hi": works, whole function is hoisted
function sayHi() { console.log("hi"); }
```

### Closures

**Say:** A closure is a function **plus the variables from the scope where it was created**. The inner function keeps access to the outer function's variables even after the outer function has returned. Those variables live on because the inner function still refers to them.

**Example 1: counter (private state)**
```js
function createCounter() {
    let count = 0;                 // private, nothing outside can touch it
    return function () {
        count++;
        return count;
    };
}
const counter = createCounter();
counter(); // 1
counter(); // 2: `count` survived after createCounter() finished
```

**Example 2: real world, `once` (e.g. initialise DB connection / charge payment only once)**
```js
function once(fn) {
    let called = false, result;
    return function (...args) {
        if (!called) { called = true; result = fn(...args); }
        return result;
    };
}
const init = once(() => console.log("connected"));
init(); init();   // logs "connected" only once
```
Other practical uses: **debounce/throttle** (keeps the timer ID), **memoization** (keeps the cache), module pattern / data privacy, event handlers, `setTimeout` callbacks, middleware factories in Express (`(options) => (req, res, next) => {...}`).

### var vs let

| | `var` | `let` |
|---|---|---|
| Scope | function | block `{}` |
| Re-declare in same scope | allowed | SyntaxError |
| Hoisting | initialised to `undefined` | uninitialised (TDZ) |
| Global `var` | becomes `window`/`globalThis` property | doesn't |
| In loops with callbacks | one shared variable | new binding per iteration |

**Accessing `var` before initialisation:** you get `undefined`, no error.
```js
console.log(x); // undefined
var x = 10;
```

**Accessing `let` before initialisation:** `ReferenceError: Cannot access 'y' before initialization`.
The time from the start of the block until the `let` line runs is the **Temporal Dead Zone (TDZ)**. The variable exists (it *is* hoisted), but you can't touch it yet.
```js
console.log(y); // ReferenceError
let y = 10;
```

### Regular function vs arrow function

| | Regular | Arrow |
|---|---|---|
| `this` | set by **how it's called** (`obj.fn()`, `new`, `call/bind`) | **lexical**: taken from the surrounding scope, can't be changed by `call/bind` |
| `arguments` object | yes | no (use `...args`) |
| Can use `new` | yes (has `prototype`) | no, TypeError |
| Syntax | `function f() {}` | `() => x` with implicit return |
| Good for | object methods, constructors | callbacks (`map`, `setTimeout`), keeping outer `this` |

```js
const obj = {
    name: "Ayush",
    regular() { console.log(this.name); },        // "Ayush"
    arrow: () => console.log(this.name),           // undefined: `this` is the outer scope
};
```

**Hoisting difference:**
- A function **declaration** is hoisted completely, so you can call it before the line.
- An **arrow function** (or any function *expression*) is just a value in a variable, so it follows that variable's rules:
```js
a();  // TypeError: a is not a function   (var a is undefined at this point)
var a = () => {};

b();  // ReferenceError (TDZ)
const b = () => {};
```

### map, filter, reduce

**Say:** These are array methods that take a callback. They **don't change the original array**.
- **`map`** transforms each element → returns a **new array of the same length**.
- **`filter`** keeps elements whose callback returns truthy → returns a **new array** (can be shorter, or empty `[]`, never `undefined`).
- **`reduce`** combines all elements into **one value** (number, object, array, anything).

```js
const nums = [1, 2, 3, 4];
nums.map(n => n * 2);           // [2, 4, 6, 8]
nums.filter(n => n % 2 === 0);  // [2, 4]
nums.reduce((acc, n) => acc + n, 0); // 10
```

**On which data structure do you use map?** On **arrays** (`Array.prototype.map`), and array-likes such as typed arrays. Plain objects don't have `.map`; use `Object.entries(obj).map(...)`. A `Map` object has no `.map` either; convert it first: `[...myMap].map(...)`.

**Accumulator:** the first parameter of the reduce callback. It's the "running result" carried from one iteration to the next. Its starting value is the **second argument** to `reduce`.
```js
// Group people by city: accumulator is an object
const people = [{ name: "A", city: "Delhi" }, { name: "B", city: "Pune" }, { name: "C", city: "Delhi" }];
const byCity = people.reduce((acc, p) => {
    (acc[p.city] ||= []).push(p.name);
    return acc;                      // always return the accumulator!
}, {});
// { Delhi: ["A", "C"], Pune: ["B"] }
```
Gotcha: `[].reduce((a, b) => a + b)` with **no initial value** on an empty array throws TypeError. Always pass an initial value.

### Data types

**Primitive (7):** `string`, `number`, `bigint`, `boolean`, `undefined`, `null`, `symbol`
- Immutable, **copied by value**.

**Non-primitive (reference):** `object`, which includes arrays, functions, Date, Map, Set, etc.
- **Copied by reference**: two variables can point to the same object.

```js
let a = 5;  let b = a;  b = 6;       // a still 5
let o = { x: 1 }; let p = o; p.x = 2; // o.x is now 2: same object
```
Quirks to mention: `typeof null === "object"` (a historical bug), `typeof function(){} === "function"`, `Array.isArray([])` to check for arrays.

### find vs filter

**`find`** returns the **first element** that matches, or `undefined` if none. It **stops as soon as it finds one**.

```js
const users = [{ id: 1, name: "A" }, { id: 2, name: "B" }];
users.find(u => u.id === 2);     // { id: 2, name: "B" }
users.filter(u => u.id === 2);   // [ { id: 2, name: "B" } ]
users.find(u => u.id === 9);     // undefined
users.filter(u => u.id === 9);   // []
```

| | `find` | `filter` |
|---|---|---|
| Returns | one element or `undefined` | array (maybe empty) |
| Stops early | yes, at first match | no, checks every element |
| Use for | lookup by ID | all matches |

Related: `findIndex` (index or -1), `some` (boolean), `findLast`.

---

## 3. Node.js & Async Programming

### What is Node.js? Architecture

**Say:** Node.js is a **JavaScript runtime** built on Chrome's **V8** engine, so you can run JS on the server. It's **single-threaded, event-driven and non-blocking**: one main thread runs your JS, and slow I/O (files, network, DB) is handed off so the thread never sits waiting.
- **V8:** compiles and runs the JS.
- **libuv** (C library): provides the **event loop** and a **thread pool** (default 4 threads, `UV_THREADPOOL_SIZE`) for things the OS can't do asynchronously: file system, `crypto`, `zlib`, `dns.lookup`. Network I/O uses the OS's async mechanisms (epoll/kqueue) directly.
- **Event loop phases:** timers (`setTimeout`/`setInterval`) → pending callbacks → poll (I/O) → check (`setImmediate`) → close callbacks.
  - Between callbacks, the microtask queues run: `process.nextTick` first, then promises.
- **Good for:** I/O-heavy work (APIs, real-time, streaming).
- **Bad for:** CPU-heavy work on the main thread, which blocks everyone → use worker threads.

(Your notes: `14-12-2026/js/event_loop_phase.txt`, `14-12-2026/js/tricky_output.js`)

### Buffer

**Say:** A Buffer is a **fixed-size chunk of raw binary memory**, allocated *outside* the V8 heap. Node uses it to handle binary data like files, network packets and images. It's like an array of bytes (0–255).
```js
const buf = Buffer.from("hello");   // <Buffer 68 65 6c 6c 6f>
buf.toString();                     // "hello"
Buffer.alloc(10);                   // 10 zero-filled bytes
```

### Streams

**Say:** A stream handles data **piece by piece (in chunks)** instead of loading everything into memory at once. Purpose: **low memory use** (you can process files larger than RAM) and **faster time to first byte** (start working on the first chunk immediately). Streams also handle **backpressure**: if the writer is slow, the reader pauses.

**4 types:**
1. **Readable:** you read from it. `fs.createReadStream`, HTTP request (`req`).
2. **Writable:** you write to it. `fs.createWriteStream`, HTTP response (`res`).
3. **Duplex:** both readable and writable, independently. TCP socket.
4. **Transform:** a duplex that changes data as it passes through. `zlib.createGzip()`, encryption.

**Change the buffer size:** the **`highWaterMark`** option (in bytes).
```js
fs.createReadStream("big.txt", { highWaterMark: 1024 * 1024 }); // 1 MB chunks
```
Defaults: **64 KB** for `fs` read streams. Generic streams were 16 KB, raised to 64 KB in Node 22. In `objectMode` it counts objects (default 16).

### Scenario: read a 100 GB file without crashing

**Say:** "Never `fs.readFile`. It loads the whole file into memory, which would crash the process (and there's a maximum buffer size anyway). I'd **stream** it in chunks, and since it's text I'd read it **line by line** with `readline`. Memory stays roughly the size of one chunk, whatever the file size."

```js
const fs = require("fs");
const readline = require("readline");

async function processFile(path) {
    const rl = readline.createInterface({
        input: fs.createReadStream(path, { highWaterMark: 1024 * 1024 }),
        crlfDelay: Infinity,               // treat \r\n as one line break
    });
    let count = 0;
    for await (const line of rl) {         // one line at a time
        count++;                           // process / aggregate here
    }
    return count;
}
```
Extra points:
- If you're writing output (to a file or S3), use **`stream.pipeline()`** so backpressure and errors are handled.
- Insert into the DB in **batches** (e.g. 1,000 rows at a time), not row by row.
- For CPU-heavy work per line, use **worker threads** or split the file into byte ranges and process them in parallel.
- Track progress/offset so you can **resume** after a crash.

### Callback hell

**Say:** When async steps depend on each other, each callback nests inside the previous one, making a "pyramid of doom".
**Problems:**
- Hard to read and maintain.
- Error handling has to be repeated at every level.
- Hard to add steps or run things in parallel.
- *Inversion of control*: you trust a library to call your callback exactly once.

```js
getUser(id, (err, user) => {
    if (err) return handle(err);
    getOrders(user, (err, orders) => {
        if (err) return handle(err);
        getPayment(orders[0], (err, payment) => { /* ...deeper... */ });
    });
});
```
**Fixes:**
- **Promises** (`.then` chaining).
- **async/await** (best).
- `util.promisify` to convert old callback APIs.
- Named functions instead of nested anonymous ones.

```js
const user = await getUser(id);
const orders = await getOrders(user);
const payment = await getPayment(orders[0]);
```

### Promises

**Say:** A Promise is an object representing the **future result of an async operation**: a placeholder for a value you don't have yet.

**States:**
- **pending** (the initial/default state)
- **fulfilled** (resolved with a value)
- **rejected** (failed with a reason)

Once it's fulfilled or rejected it's **settled**, and it can never change state again.

**`Promise.all` vs `Promise.allSettled`:**

| | `Promise.all` | `Promise.allSettled` |
|---|---|---|
| Resolves when | **all** fulfil | all are **settled** (fulfilled or rejected) |
| If one rejects | **rejects immediately** (fail-fast) with that error | never rejects; reports each result |
| Result | array of values (in input order) | array of `{status: "fulfilled", value}` / `{status: "rejected", reason}` |
| Use when | you need **every** result (all-or-nothing): load user + orders + wallet for one page | tasks are **independent** and partial success is OK: send 100 notifications, then report which failed |

Note: with `Promise.all`, the other promises keep running after the first rejection. You just stop waiting for them.
Also know: `Promise.race` (first to *settle*), `Promise.any` (first to *fulfil*).

### async / await

**Say:** Syntax on top of promises that makes async code read like synchronous code.
- An `async` function **always returns a Promise**.
- `await` pauses **that function only** (not the thread) until the promise settles.
- Errors are caught with normal **try/catch**.

**Why use it:** much more readable than `.then` chains or callbacks, easy error handling, easy loops and conditionals.

```js
async function getDashboard(id) {
    try {
        const [user, orders] = await Promise.all([getUser(id), getOrders(id)]); // parallel!
        return { user, orders };
    } catch (err) {
        logger.error(err);
        throw err;
    }
}
```
Gotcha worth mentioning: `await a(); await b();` runs them **one after another**. If they don't depend on each other, run them in parallel with `Promise.all`.

---

## 4. Coding Tasks

### Flatten a deeply nested array (keep order)

You've done this already (`15-12-2026/js/flatten_array.js`).
```js
function flatten(arr) {
    const result = [];
    for (const item of arr) {
        if (Array.isArray(item)) result.push(...flatten(item));
        else result.push(item);
    }
    return result;
}
flatten([1, [2, [3, 4], 5], [6, 7]]); // [1, 2, 3, 4, 5, 6, 7]
```
Mention:
- **Built-in:** `arr.flat(Infinity)`.
- **Very deep nesting** → recursion can overflow the stack → **iterative version with a stack**:
```js
function flattenIter(arr) {
    const stack = [...arr], result = [];
    while (stack.length) {
        const item = stack.pop();
        if (Array.isArray(item)) stack.push(...item);
        else result.push(item);
    }
    return result.reverse();   // we popped from the end, so reverse to keep order
}
```

### Output: setTimeout in a loop

```js
for (var i = 0; i < 3; i++) {
    setTimeout(() => console.log(i), 1000);
}
// 3 3 3
```
**Why:** `var` is function-scoped, so there's **one** `i` shared by all callbacks. The callbacks run after the loop has finished, when `i` is already 3.

```js
for (let i = 0; i < 3; i++) {
    setTimeout(() => console.log(i), 1000);
}
// 0 1 2
```
**Why:** `let` creates a **new `i` for each iteration**, and each callback closes over its own copy.

Fixes when stuck with `var`:
- An IIFE: `(function (j) { setTimeout(() => console.log(j)); })(i)`
- Pass `i` as setTimeout's third argument: `setTimeout(console.log, 1000, i)`

### Output: async execution order

**Rule (Node):**
1. All synchronous code
2. `process.nextTick` queue
3. Promise microtasks (`.then`, code after `await`)
4. Timers (`setTimeout`)
5. Check phase (`setImmediate`)

Microtasks drain completely between each step.

```js
console.log('A');
setTimeout(() => console.log('B'), 0);
setImmediate(() => console.log('C'));
Promise.resolve().then(() => console.log('D'));
process.nextTick(() => console.log('E'));
(async () => { console.log('F'); await null; console.log('G'); })();
console.log('H');
```
**Output:** `A F H E D G` then `C B` or `B C`.
- `F` is synchronous: an async function runs synchronously until its first `await`.
- `G` is a microtask, queued after `D`.
- **B vs C is not guaranteed in the main module.** It depends on how quickly the process starts. *Inside an I/O callback*, `setImmediate` always runs first. Saying this impresses interviewers. (Your note: `15-12-2026/js/event_loop_output.js`)

Harder one (your `tricky_output.js` q1):
```js
console.log("1");
Promise.resolve().then(() => {
    console.log("2");
    process.nextTick(() => console.log("3"));
    Promise.resolve().then(() => console.log("4"));
});
process.nextTick(() => {
    console.log("5");
    Promise.resolve().then(() => console.log("6"));
});
console.log("7");
// 1 7 5 2 6 4 3
```
**Why:**
1. Synchronous: `1 7`.
2. The nextTick queue runs: `5`, which queues promise `6`.
3. The promise queue runs in FIFO order: `2` (queues nextTick `3` and promise `4`), then `6`, then `4`.
4. The promise queue is empty, so the nextTick queue runs again: `3`.

### Sort an array without `.sort()`

**Bubble sort:** the simplest to write in an interview. Mention its complexity and the early-exit optimisation.
```js
function bubbleSort(arr) {
    const a = [...arr];                       // don't mutate input
    for (let i = 0; i < a.length - 1; i++) {
        let swapped = false;
        for (let j = 0; j < a.length - 1 - i; j++) {   // last i items already in place
            if (a[j] > a[j + 1]) {
                [a[j], a[j + 1]] = [a[j + 1], a[j]];
                swapped = true;
            }
        }
        if (!swapped) break;                  // already sorted → O(n) best case
    }
    return a;
}
bubbleSort([5, 3, 8, 1, 9, 2]); // [1, 2, 3, 5, 8, 9]
```
Time: O(n²) worst, O(n) best. Space: O(1) extra (O(n) here because of the copy).

If asked for something faster, **merge sort**, O(n log n):
```js
function mergeSort(a) {
    if (a.length <= 1) return a;
    const mid = Math.floor(a.length / 2);
    const left = mergeSort(a.slice(0, mid)), right = mergeSort(a.slice(mid));
    const out = [];
    let i = 0, j = 0;
    while (i < left.length && j < right.length) out.push(left[i] <= right[j] ? left[i++] : right[j++]);
    while (i < left.length) out.push(left[i++]);
    while (j < right.length) out.push(right[j++]);
    return out;
}
```
(If they say "no built-ins at all", write `out[out.length] = …` instead of `push` and copy with loops instead of `slice`.)

### Minimal HTTP server, no Express

```js
const http = require("http");

const server = http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Hello World");
});

server.listen(3000, () => console.log("Server running on http://localhost:3000"));
```
Bonus: basic routing with `if (req.method === "GET" && req.url === "/")`, and a 404 for anything else. `req` is a Readable stream and `res` is a Writable stream, which ties back to the Streams question.

---

## 5. Databases

### MongoDB aggregation pipeline

**Say:** A way to **process and analyse data inside MongoDB**, by passing documents through a sequence of **stages**, where each stage's output is the next stage's input. Like a Unix pipe. Purpose: grouping, filtering, reshaping, joining and computing stats on the DB server, instead of pulling everything into Node.

Common stages:
- `$match` (filter)
- `$group` (aggregate)
- `$sort`, `$limit`, `$skip`
- `$project` (choose/reshape fields)
- `$lookup` (join another collection)
- `$unwind` (split an array into separate documents)
- `$facet` (several pipelines at once, e.g. data + total count)

```js
// Total spent per user on completed orders this year, top 5
db.orders.aggregate([
    { $match: { status: "completed", createdAt: { $gte: ISODate("2026-01-01") } } },
    { $group: { _id: "$userId", total: { $sum: "$amount" }, orders: { $sum: 1 } } },
    { $sort: { total: -1 } },
    { $limit: 5 },
]);
```
Tip: put `$match` **first** so it can use indexes and shrink the data early.
**Where you used it:** [fill in: e.g. reports or dashboards in UChat / admin panel stats]. If you haven't used it in production, say "I've used it for [X]" only if that's true.

### MySQL vs PostgreSQL. Why do so many relational DBs exist?

**Say:** Both are open-source relational databases using SQL. Differences:
- **PostgreSQL:**
  - *Object-relational*, very standards-compliant.
  - Rich data types: **JSONB**, arrays, UUID, ranges, enums.
  - Advanced indexes: GIN (for JSON/full-text), GiST, BRIN, **partial** and **expression** indexes.
  - Strong for complex queries and analytics (CTEs, window functions).
  - Extensions like PostGIS.
  - MVCC for concurrency.
- **MySQL:**
  - Simpler, very popular for read-heavy web apps.
  - Easy replication, huge hosting ecosystem.
  - InnoDB engine.
  - Historically less strict about data validation.
- **Why we picked Postgres on Exchange:** [fill in, e.g. strong transactions + constraints for financial data, JSONB for flexible document metadata].

**Why so many exist:** different trade-offs and history.
- **Oracle:** commercial, enterprise features, paid support.
- **MySQL:** web/LAMP era, now owned by Oracle.
- **MariaDB:** a community **fork of MySQL**, created after Oracle bought it.
- **PostgreSQL:** academic roots, focused on features and correctness.

Licensing, performance profiles, features and ecosystems all differ.

### Second-highest salary

```sql
-- Way 1: subquery (works everywhere, handles duplicates)
SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);

-- Way 2: DISTINCT + LIMIT/OFFSET
SELECT DISTINCT salary
FROM employees
ORDER BY salary DESC
LIMIT 1 OFFSET 1;

-- Way 3: Nth highest with a window function (N = 2)
SELECT DISTINCT salary
FROM (
    SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
    FROM employees
) t
WHERE rnk = 2;
```
Points to mention:
- **Duplicates:** if the top salary appears twice, `DISTINCT` / `DENSE_RANK` still give the real 2nd.
- **No second salary:** Way 1 returns `NULL`, while Way 2 returns no rows.

### Insert multiple rows in one query

```sql
INSERT INTO employees (name, department, salary)
VALUES
    ('Asha',  'Engineering', 90000),
    ('Ravi',  'Sales',       60000),
    ('Meera', 'HR',          55000);
```
Why: one round trip, one statement, much faster than separate inserts. For millions of rows in Postgres, use **`COPY`**. In Node, send batches (e.g. 1,000 rows per query) with **parameterised values**, never string concatenation (SQL injection).

### LEFT JOIN, Primary Key, Foreign Key

**LEFT JOIN:** returns **all rows from the left table**, plus matching rows from the right. Where there's no match, the right side's columns are `NULL`.
```sql
-- All users, with their orders if any (users with no orders still appear)
SELECT u.id, u.name, o.id AS order_id
FROM users u
LEFT JOIN orders o ON o.user_id = u.id;

-- Users who have NEVER ordered:
... WHERE o.id IS NULL;
```

**Primary key:**
- A column (or set of columns) that **uniquely identifies each row**.
- Must be **unique and NOT NULL**, and there's only one per table.
- Automatically indexed.
- Example: `users.id`.

**Foreign key:**
- A column that **references the primary key of another table**, e.g. `orders.user_id → users.id`.
- Why: **referential integrity**. You can't create an order for a user who doesn't exist, and you control what happens on delete (`ON DELETE CASCADE / RESTRICT / SET NULL`).
- Note: Postgres does **not** automatically index foreign-key columns, so add an index yourself if you join or filter on them.

### Database indexes

**Say:** An index is a separate data structure (usually a **B-tree**) that stores column values in sorted order, with pointers to the rows. It's like a book's index. Without one, the DB does a **full table scan**, O(n). With one, a lookup is about **O(log n)**.

**Why:** fast `WHERE`, `JOIN`, `ORDER BY`, and enforcing uniqueness.

**Cost:**
- Slower writes: every INSERT/UPDATE also updates the index.
- Extra storage.

So index what you actually query, not every column.

**Know:**
- **Composite** index `(a, b)` helps queries on `a` or `a + b`, but not `b` alone (*leftmost prefix* rule).
- Check whether an index is used with **`EXPLAIN ANALYZE`**.
- An index often **isn't used** when you wrap the column in a function (`WHERE LOWER(email) = …` → use an expression index), use a leading wildcard `LIKE '%x'`, or the table is very small.
- Your story: indexes were part of the 3× speed-up after moving to Postgres.

---

## 6. AWS & Containers

### Serverless

**Say:** You write and deploy code **without managing servers**. The cloud provider runs it, **scales it automatically** (including down to zero), and you **pay only while it's running**. It's usually event-driven.
- Examples: AWS Lambda, API Gateway, DynamoDB, S3, Fargate.
- **Pros:** no server maintenance, auto-scaling, cheap for spiky or low traffic.
- **Cons:** **cold starts**, time limits (Lambda max 15 min), vendor lock-in, harder local debugging, can get expensive under constant high load.

("Serverless" still uses servers. You just don't manage them.)

### S3

**What it is:** **object storage**. Files are stored as *objects* in *buckets*, each found by a *key* (like a path). Designed for 99.999999999% (11 nines) durability, it scales without limit, and has storage classes for cost (Standard, Infrequent Access, Glacier).

**What can you store:** **any file type**: images, videos, PDFs, documents, backups, logs, static website files, data-lake files. Each object can be up to **5 TB**.

**Ways to upload:**
1. **AWS Console** (browser).
2. **AWS CLI:** `aws s3 cp file.pdf s3://bucket/` or `aws s3 sync`.
3. **SDK from the backend:** `PutObjectCommand` (AWS SDK v3).
4. **Multipart upload:** big files in parallel parts. Required above **5 GB**, recommended above ~100 MB. `@aws-sdk/lib-storage` `Upload` handles it for you.
5. **Presigned URL (PUT/POST):** the backend generates a temporary signed URL and the **client uploads directly to S3**, so the file never passes through your server. *This is what you did on Exchange.*
6. Others: S3 Transfer Acceleration (fast long-distance uploads), AWS DataSync / Snowball (huge migrations), events from other AWS services.

### Lambda & Step Functions

**Lambda:** run a function in response to **events**, with no server.
- **Triggers:** API Gateway (HTTP), S3 upload, SNS/SQS messages, EventBridge schedule (cron), DynamoDB streams.
- **Limits:** 15-minute maximum run time; memory 128 MB–10 GB (CPU scales with memory).
- **Billing:** per request + per millisecond of run time.
- **Cold starts:** the first call after an idle period is slower.

**How you used it:** [fill in honestly, e.g. on UChat: processing files after an S3 upload, sending notifications through SNS/SES, scheduled cleanup jobs].

**Step Functions:** a service to **orchestrate multiple steps** (often Lambdas) as a **state machine** defined in JSON (Amazon States Language).
- Built-in **retries, error catching, branching (Choice), parallel steps, Map (loop over items), Wait**.
- Visual execution history.
- **Standard** workflows: long-running (up to 1 year), exactly-once.
- **Express** workflows: high-volume, short.
- **Use case:** multi-step pipelines. E.g. Exchange asset onboarding: upload document → AI extraction → validation → human review → listing. It's also a good fit for the **saga pattern**.

**Have you used them?** Your resume doesn't list them, so if you haven't, say:
> "Not in production. Our workflows were [fill in: queues / cron / code-level orchestration]. But I understand the model: a state machine with built-in retries and error handling. It would fit our asset-onboarding flow well."

Honest + shows understanding beats bluffing.

### API Gateway schema validation

**Say:**
- In **API Gateway REST APIs**, you define a **Model**: a **JSON Schema** (draft 4) for the request body.
- Then you attach a **Request Validator** to the method: validate the body, the query/path parameters and headers, or both.
- Invalid requests are rejected with **400 Bad Request** before your Lambda runs, so you don't pay for the call and your code stays cleaner.
- You can set this up in the console, through an OpenAPI spec (`x-amazon-apigateway-request-validators`), or with IaC (CDK / SAM / Serverless Framework).

Caveat worth mentioning: **HTTP APIs** (the cheaper API Gateway type) **don't support request validation**. There you validate inside the Lambda with a library like **Zod / Joi / AJV**. Many teams validate in code anyway, for better error messages.

### Docker & Kubernetes

**Docker:**
- Packages an app **with all its dependencies** (runtime, libraries, config) into an **image**. A running instance of an image is a **container**.
- Solves "works on my machine": same image in dev, staging and prod.
- Containers are lighter than VMs because they share the host OS kernel.
- Key ideas:
  - Dockerfile (build steps)
  - Layers and caching
  - Multi-stage builds (smaller images)
  - Volumes (persistent data)
  - Docker Compose (run several containers locally)
- Your story: you containerised the company's frontend + backend into one Docker Compose setup, so the whole stack runs with one command.

**Kubernetes (K8s):**
- A **container orchestrator**: it runs and manages many containers across a **cluster** of machines.
- Handles **scheduling** (which machine runs what), **auto-scaling**, **self-healing** (restarts crashed containers), **rolling updates and rollbacks**, **service discovery and load balancing**, and config/secrets.
- Key objects:
  - **Pod** (one or more containers)
  - **Deployment** (desired number of pods + updates)
  - **Service** (stable network address)
  - **Ingress** (external HTTP routing)
  - **ConfigMap / Secret**
- On AWS it's offered as **EKS**; the simpler AWS-native alternative is **ECS**.

**One line to remember:** Docker **builds and runs** a container; Kubernetes **manages many containers in production** at scale.

Your resume has Docker but not Kubernetes. If you haven't used K8s hands-on:
> "I've used Docker and Docker Compose day to day. Our deployments were [fill in]. I understand K8s concepts and I'm comfortable picking it up."
