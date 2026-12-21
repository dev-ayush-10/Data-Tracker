# Interview Script: Questions & Answers (easy version)

How to use this: **Say** = what you speak, in simple words. Code = what you write if asked.
**[fill in]** = only you know this; answer it honestly before the interview.
Tip: answer in 2–4 sentences first. Go deeper only if they ask a follow-up.
Deeper project details: `resume_interview_prep.md` (same folder).

---

## 1. General & Project Experience

### Self-introduction (30–60 sec)

> "Hi, I'm Ayush. I'm a Senior Software Engineer at Appinventiv with almost 5 years of experience, mostly on the backend with Node.js and TypeScript.
> Right now I work on *Exchange*, a platform where people can buy small shares of real-estate properties, like buying stocks. I handle the payment part that adds and removes money from user wallets. I also moved our database from Neo4j to PostgreSQL, which made our APIs about 3 times faster, and I added security features like passkey login.
> Before this I worked on *UChat*, a telecom app with around a million users. There I helped break one big server into smaller services, and I used Redis caching to bring the home screen load time down from 15 seconds to about 1 second.
> I got promoted to senior this April, and now I'm looking for [fill in]."

Practise it out loud with a timer.

### Project walkthrough

Keep this order: **what the product does → how it's built → what I did → one hard problem → the result.**

- **Exchange (current):**
  - **What it does:** property owners list their assets. We check documents (partly with AI), value the property, then list it. Users buy small shares, and money moves through their wallets.
  - **How it's built:** Node.js/TypeScript, PostgreSQL, AWS S3. [fill in]
  - **Good "hard problem" to talk about:** making sure the same payment is never added twice, or the database migration.
- **UChat (previous Node project):** one big server split into 6 smaller services that talk to each other. We moved from our own servers to AWS and added Redis caching.

### How do you use AWS? Do you deploy yourself?

Be honest. Pick what's true:

> "When code is merged, our GitLab pipeline runs the tests, builds the app and deploys it to [fill in: EC2 / ECS / Lambda]. The server setup itself is handled by [fill in: our DevOps team / us]. On Exchange I handled the production releases: making sure each release went out smoothly, running the database changes, checking everything after deploy, and rolling back if something broke.
> In my code I use **S3** for files, **Lambda** for small background jobs, **SNS/SES** for notifications and emails, and **Cognito** for login on UChat."

If a DevOps team handles servers, that's fine. Just show you understand what the pipeline does.

---

## 2. JavaScript Fundamentals

### Hoisting

**Say:** Before JavaScript runs your code, it first scans it and sets up all the variable and function names. So it *feels* like declarations get moved to the top. But only the **name** moves up, not the value.
- `var` → moved up and set to `undefined`
- `let` / `const` → moved up but **locked** until their line runs
- normal functions → moved up **completely**, so you can call them before you write them

```js
console.log(a);      // undefined (name exists, value not yet)
var a = 5;

sayHi();             // works! prints "hi"
function sayHi() { console.log("hi"); }
```

### Closures

**Say:** A closure is when an inner function **remembers the variables of the outer function**, even after the outer function has finished running. It's like the function carries a small backpack of variables with it.

**Example 1: counter**
```js
function createCounter() {
    let count = 0;                 // nobody outside can change this
    return function () {
        count++;
        return count;
    };
}
const counter = createCounter();
counter(); // 1
counter(); // 2: it still remembers count
```

**Example 2, real world: run something only once** (e.g. connect to the DB once)
```js
function once(fn) {
    let called = false, result;
    return function (...args) {
        if (!called) { called = true; result = fn(...args); }
        return result;
    };
}
const init = once(() => console.log("connected"));
init(); init();   // prints "connected" only once
```
Other everyday uses: **debounce** (search box waits until you stop typing), **caching results**, keeping data private.

### var vs let

**Say:**
- `var` works inside the whole **function**; `let` works only inside its **block** `{ }`.
- You can declare `var` twice; `let` gives an error.
- With `var` in loops, all iterations share one variable; `let` gives each iteration its own copy.

**Using `var` before its line:** you get `undefined`, no error.
```js
console.log(x); // undefined
var x = 10;
```

**Using `let` before its line:** you get an **error**: `ReferenceError: Cannot access 'y' before initialization`.
The gap between the start of the block and the `let` line is called the **Temporal Dead Zone (TDZ)**. The variable exists, but you're not allowed to touch it yet.
```js
console.log(y); // ReferenceError
let y = 10;
```

### Regular function vs arrow function

**Say:** The main difference is **`this`**.
- In a **regular function**, `this` depends on *who calls* the function.
- An **arrow function** doesn't have its own `this`. It uses the `this` from the place where it was written.

Arrow functions also can't be used with `new` and don't have `arguments`, but they're shorter to write, which makes them great for callbacks.

```js
const obj = {
    name: "Ayush",
    regular() { console.log(this.name); },   // "Ayush"
    arrow: () => console.log(this.name),     // undefined: arrow has no own `this`
};
```

**Hoisting difference:**
- A normal function can be called **before** it's written.
- An arrow function is stored in a variable, so it behaves like that variable: you **can't** call it before its line.
```js
a();  // TypeError: a is not a function   (var a is undefined here)
var a = () => {};

b();  // ReferenceError (let/const are locked until their line)
const b = () => {};
```

### map, filter, reduce

**Say:** All three loop over an array and **don't change the original array**.
- **`map`** changes every item → gives a **new array, same length**.
- **`filter`** keeps only the items that pass a check → gives a **new array** (maybe shorter, maybe empty `[]`).
- **`reduce`** combines all items into **one value** (like a total).

```js
const nums = [1, 2, 3, 4];
nums.map(n => n * 2);           // [2, 4, 6, 8]
nums.filter(n => n % 2 === 0);  // [2, 4]
nums.reduce((acc, n) => acc + n, 0); // 10
```

**Which data structure is `map` used on?** **Arrays.** Plain objects don't have `.map`; you first convert with `Object.entries(obj)`.

**Accumulator:** the "running total" in `reduce`. It starts with the value you pass at the end (`0` above) and carries the result from one step to the next.
```js
// Group people by city: here the accumulator is an object
const people = [{ name: "A", city: "Delhi" }, { name: "B", city: "Pune" }, { name: "C", city: "Delhi" }];
const byCity = people.reduce((acc, p) => {
    (acc[p.city] ||= []).push(p.name);
    return acc;                      // always return it!
}, {});
// { Delhi: ["A", "C"], Pune: ["B"] }
```
Tip: always give `reduce` a starting value. On an empty array without one, it throws an error.

### Data types

**Say:** JavaScript has two groups.
- **Primitive (7):** `string`, `number`, `bigint`, `boolean`, `undefined`, `null`, `symbol`.
  - Simple values, **copied by value**.
- **Non-primitive:** `object`, which includes arrays, functions, dates, etc.
  - **Copied by reference**: two variables can point to the *same* object.

```js
let a = 5;  let b = a;  b = 6;       // a is still 5
let o = { x: 1 }; let p = o; p.x = 2; // o.x is now 2: same object!
```
Fun fact they like: `typeof null` gives `"object"`. It's an old bug in JavaScript.

### find vs filter

**Say:** **`find`** gives you the **first item** that matches, or `undefined` if nothing matches. It stops as soon as it finds one. **`filter`** gives you **all matching items** in a new array.

```js
const users = [{ id: 1, name: "A" }, { id: 2, name: "B" }];
users.find(u => u.id === 2);     // { id: 2, name: "B" }
users.filter(u => u.id === 2);   // [ { id: 2, name: "B" } ]
users.find(u => u.id === 9);     // undefined
users.filter(u => u.id === 9);   // []
```
**One line:** use `find` to get **one** item (like by ID), and `filter` to get **many**.

---

## 3. Node.js & Async Programming

### What is Node.js?

**Say:** Node.js lets you run JavaScript on the server. It uses Chrome's **V8** engine to run the code.

**Key idea:** Node has **one main thread**, but it **doesn't wait** for slow work like reading files, calling APIs or querying the database. It hands that work off, keeps serving other requests, and comes back when the result is ready. The thing that manages this is the **event loop**.

Think of a waiter taking orders: he doesn't stand in the kitchen waiting for one dish. He takes the next order and brings food when it's ready.

- **Great for:** APIs, real-time apps, lots of I/O.
- **Not great for:** heavy calculations, because they block that one thread. Use **worker threads** for those.

(Your notes: `14-12-2026/js/event_loop_phase.txt`)

### Buffer

**Say:** A Buffer is a box of **raw binary data** (bytes). Node uses it for things like files, images and network data.
```js
const buf = Buffer.from("hello");   // <Buffer 68 65 6c 6c 6f>
buf.toString();                     // "hello"
```

### Streams

**Say:** A stream lets you handle data **in small pieces (chunks)** instead of loading everything at once. Like watching a YouTube video while it's still loading, instead of downloading the whole file first.

**Why:** it uses very little memory, and you can start working right away.

**4 types:**
1. **Readable:** you read from it (reading a file, an incoming request).
2. **Writable:** you write to it (writing a file, sending a response).
3. **Duplex:** both read and write (a network socket).
4. **Transform:** changes data while passing it along (zipping a file).

**Change the chunk size:** use the **`highWaterMark`** option.
```js
fs.createReadStream("big.txt", { highWaterMark: 1024 * 1024 }); // 1 MB chunks
```
(The default is 64 KB.)

### Scenario: read a 100 GB file without crashing

**Say:** "I won't use `fs.readFile`, because that tries to load all 100 GB into memory and the server would crash. Instead I'll use a **stream** and read the file **line by line**. That way only a small piece is in memory at any time, no matter how big the file is."

```js
const fs = require("fs");
const readline = require("readline");

async function processFile(path) {
    const rl = readline.createInterface({
        input: fs.createReadStream(path),
        crlfDelay: Infinity,
    });
    let count = 0;
    for await (const line of rl) {   // one line at a time
        count++;                     // do your work here
    }
    return count;
}
```
Extra points if they ask more:
- Save results to the DB in **batches** (e.g. 1,000 rows at a time).
- Remember where you stopped, so you can **resume** if it crashes.

### Callback hell

**Say:** When one async task depends on another, you put a callback inside a callback inside a callback… The code keeps moving right and looks like a pyramid. It's hard to read, hard to handle errors in (you repeat the error check at every level), and hard to change.

```js
getUser(id, (err, user) => {
    getOrders(user, (err, orders) => {
        getPayment(orders[0], (err, payment) => {
            // ...and it keeps going deeper
        });
    });
});
```
**How to fix it:** use **Promises**, or better, **async/await**. The code becomes flat and easy to read.
```js
const user = await getUser(id);
const orders = await getOrders(user);
const payment = await getPayment(orders[0]);
```

### Promises

**Say:** A Promise is like an **order token at a restaurant**: you don't have your food yet, but you'll get it later, or be told it failed.

**3 states:**
- **pending:** waiting. This is the **starting state**.
- **fulfilled:** done successfully, with a value.
- **rejected:** failed, with an error.

Once it's fulfilled or rejected, it never changes again.

**`Promise.all` vs `Promise.allSettled`:**
- **`Promise.all`:** waits for all of them, but if **even one fails, the whole thing fails** right away. Use it when you need **every** result, e.g. loading user + orders + wallet for one page. If one is missing, the page can't load.
- **`Promise.allSettled`:** waits for **all** of them, **never fails**, and tells you which ones passed and which failed. Use it when tasks are **independent**, e.g. sending 100 notifications: if 2 fail, you still want to know about the other 98.

### async / await

**Say:** async/await is a cleaner way to write promises, so async code reads top to bottom like normal code.
- An `async` function always returns a promise.
- `await` waits for a promise to finish (only inside that function; the server keeps doing other things).
- Errors are handled with a simple `try/catch`.

```js
async function getDashboard(id) {
    try {
        const [user, orders] = await Promise.all([getUser(id), getOrders(id)]);
        return { user, orders };
    } catch (err) {
        console.error(err);
        throw err;
    }
}
```
Good tip to mention: if two calls don't depend on each other, run them **together** with `Promise.all` instead of awaiting one after the other. It's faster.

---

## 4. Coding Tasks

### Flatten a nested array (keep the order)

You've done this already (`15-12-2026/js/flatten_array.js`).
```js
function flatten(arr) {
    const result = [];
    for (const item of arr) {
        if (Array.isArray(item)) result.push(...flatten(item)); // go inside
        else result.push(item);
    }
    return result;
}
flatten([1, [2, [3, 4], 5], [6, 7]]); // [1, 2, 3, 4, 5, 6, 7]
```
**Say:** "If the item is an array, I call the same function on it (recursion); otherwise I add it to the result." Also mention the built-in shortcut: `arr.flat(Infinity)`.

### Output: setTimeout in a loop

```js
for (var i = 0; i < 3; i++) {
    setTimeout(() => console.log(i), 1000);
}
// 3 3 3
```
**Why:** with `var`, there's only **one `i`** shared by all the timers. By the time they run, the loop has finished and `i` is 3.

```js
for (let i = 0; i < 3; i++) {
    setTimeout(() => console.log(i), 1000);
}
// 0 1 2
```
**Why:** with `let`, **each loop round gets its own `i`**, so each timer remembers its own value.

### Output: async order

**Easy rule to remember (Node):**
1. **Normal code** first, top to bottom
2. **`process.nextTick`**
3. **Promises** (`.then`, and code after `await`)
4. **`setTimeout`**
5. **`setImmediate`**

```js
console.log('A');
setTimeout(() => console.log('B'), 0);
setImmediate(() => console.log('C'));
Promise.resolve().then(() => console.log('D'));
process.nextTick(() => console.log('E'));
(async () => { console.log('F'); await null; console.log('G'); })();
console.log('H');
```
**Output:** `A F H E D G`, then `B` and `C`.
- `F` prints right away: an async function runs normally until it hits `await`.
- `G` comes after `D` because it waits in the promise line.
- `B` vs `C` can come in either order here. Inside a file-reading callback, `setImmediate` always wins. Saying this impresses them.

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
1. Normal code: `1 7`.
2. nextTick: `5` (it adds `6` to the promise line).
3. The promise line, in order: `2` (it adds `3` and `4`), then `6`, then `4`.
4. Finally the leftover nextTick: `3`.

### Sort an array without `.sort()`

**Bubble sort:** easiest to write and explain.
**Say:** "I keep comparing neighbours and swapping them if they're in the wrong order. After each round, the biggest number 'bubbles' to the end. If a round makes no swaps, the array is already sorted, so I stop early."
```js
function bubbleSort(arr) {
    const a = [...arr];                       // copy, so the original isn't changed
    for (let i = 0; i < a.length - 1; i++) {
        let swapped = false;
        for (let j = 0; j < a.length - 1 - i; j++) {
            if (a[j] > a[j + 1]) {
                [a[j], a[j + 1]] = [a[j + 1], a[j]];   // swap
                swapped = true;
            }
        }
        if (!swapped) break;                  // already sorted, stop early
    }
    return a;
}
bubbleSort([5, 3, 8, 1, 9, 2]); // [1, 2, 3, 5, 8, 9]
```
Speed: O(n²) in general. If the array is already sorted, it's O(n) thanks to the early stop.

If they ask for something faster, **merge sort**, O(n log n). Split the array in half, sort each half, then merge them:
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

### Simple HTTP server, no Express

```js
const http = require("http");

const server = http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Hello World");
});

server.listen(3000, () => console.log("Server running on http://localhost:3000"));
```
**Say:** "Node has a built-in `http` module. `createServer` runs my function on every request, and `res.end` sends the reply."

---

## 5. Databases

### MongoDB aggregation pipeline

**Say:** It's a way to **process and summarise data inside MongoDB itself**. Data goes through **steps (stages)** one after another, like a factory line: filter → group → sort → pick the top few. It's useful for reports and stats, because the database does the heavy work instead of Node.

Common stages:
- `$match` (filter)
- `$group` (group and total)
- `$sort`, `$limit`
- `$project` (pick fields)
- `$lookup` (join another collection)

```js
// Total money spent per user on completed orders, top 5
db.orders.aggregate([
    { $match: { status: "completed" } },
    { $group: { _id: "$userId", total: { $sum: "$amount" } } },
    { $sort: { total: -1 } },
    { $limit: 5 },
]);
```
Tip: put `$match` first, so less data moves through the other steps.
**Where you used it:** [fill in honestly, e.g. reports / dashboard stats].

### MySQL vs PostgreSQL. Why so many SQL databases?

**Say:** Both are free, popular SQL databases.
- **PostgreSQL** has more features: it handles JSON data well, has more index types, and is very good with complex queries. It's also very strict about data correctness.
- **MySQL** is simpler and very common for websites that mostly read data. It's easy to set up and host.
- On Exchange we chose Postgres because [fill in, e.g. reliable transactions for money data].

**Why so many?** Each was built for different needs, by different people.
- **Oracle** is paid and made for big companies.
- **MySQL** became popular for websites.
- **MariaDB** is a free copy (fork) of MySQL, made after Oracle bought MySQL.
- **PostgreSQL** focuses on features and correctness.

### Second-highest salary

```sql
-- Easiest: the biggest salary that is smaller than the max
SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);

-- Another way: sort high to low, skip 1, take 1
SELECT DISTINCT salary
FROM employees
ORDER BY salary DESC
LIMIT 1 OFFSET 1;
```
**Say:** "I use `DISTINCT` in case two people share the top salary, so I still get the real second-highest."
If they ask for the **Nth** highest, use `DENSE_RANK()`:
```sql
SELECT DISTINCT salary
FROM (SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk FROM employees) t
WHERE rnk = 2;
```

### Insert many rows in one query

```sql
INSERT INTO employees (name, department, salary)
VALUES
    ('Asha',  'Engineering', 90000),
    ('Ravi',  'Sales',       60000),
    ('Meera', 'HR',          55000);
```
**Say:** "One query instead of three means one trip to the database, so it's much faster."

### LEFT JOIN, Primary Key, Foreign Key

**LEFT JOIN:** gives you **every row from the left table**, plus matching data from the right table. If there's no match, the right side is `NULL`.
```sql
-- All users, with their orders if they have any
SELECT u.name, o.id AS order_id
FROM users u
LEFT JOIN orders o ON o.user_id = u.id;
```
Example: users who never ordered still show up, with `order_id = NULL`.

**Primary key:** the column that **uniquely identifies each row**, like `users.id`. It can't repeat and can't be empty.

**Foreign key:** a column that **points to the primary key of another table**, like `orders.user_id → users.id`.
**Why:** it keeps data correct. You can't create an order for a user who doesn't exist.

### Indexes

**Say:** An index is like the **index at the back of a book**. Without it, the database reads every row to find what you want. With it, it jumps straight to the right rows, so searches become much faster.
**The cost:** inserts and updates get a bit slower (the index must be updated too), and it takes extra space. So only index the columns you actually search or join on.

**Your story:** adding the right indexes was part of how the Postgres migration made the APIs 3× faster.

---

## 6. AWS & Containers

### Serverless

**Say:** You write the code; AWS runs it. **You don't manage any servers.** It scales up automatically when traffic grows, and you **pay only when your code runs**.

Example: AWS Lambda.
- **Downside:** the first request after an idle period can be a little slow (a "cold start").
- **Downside:** there are time limits (Lambda: max 15 minutes).

### S3

**What is it?** AWS's storage for files. You create a **bucket** (like a folder) and put files in it. It's very safe, cheap, and almost unlimited.

**What can you store?** **Any type of file:** images, videos, PDFs, backups, logs, website files. Up to 5 TB per file.

**Ways to upload:**
1. **AWS Console:** drag and drop in the browser.
2. **AWS CLI:** `aws s3 cp file.pdf s3://my-bucket/`
3. **From backend code** with the AWS SDK.
4. **Multipart upload:** for big files. AWS uploads them in parts, in parallel.
5. **Presigned URL:** the backend creates a temporary upload link, and the **user's app uploads straight to S3** without going through our server. *This is what you used on Exchange.*

### Lambda & Step Functions

**Lambda:** a small piece of code that **runs when something happens**: a file is uploaded to S3, an API is called, a message arrives, or a schedule fires (like a cron job). You don't manage servers and you pay per run.
**How you used it:** [fill in honestly, e.g. processing files after upload, sending notifications, scheduled cleanup].

**Step Functions:** a way to **connect several steps into a workflow**, like a flowchart. Step 1 → step 2 → if X then step 3. AWS handles retries and errors for you, and you can see each run visually.
Example: document uploaded → AI reads it → check the data → send for review.

**Have you used them?** If not, say honestly:
> "Not in production, but I understand how they work. They'd fit well with our asset-onboarding flow, where a document goes through several steps."

### API Gateway schema validation

**Say:** In API Gateway (REST API type), you can define a **JSON Schema**: rules like "`email` is required and must be a string". You attach it to the API method with a **request validator**. If a request doesn't follow the rules, API Gateway **rejects it with a 400 error before it even reaches my Lambda**. That saves cost and keeps my code cleaner.

Good to add: the cheaper **HTTP API** type doesn't support this, so there I validate inside the code with a library like **Zod** or **Joi**.

### Docker & Kubernetes

**Docker:**
- **Say:** Docker packs your app **together with everything it needs** (Node version, libraries, settings) into one package called an **image**. A running image is a **container**. It runs the same way on every machine, which fixes "it works on my machine".
- **Your story:** you put the company's frontend and backend into one Docker Compose setup, so anyone could start the whole project with one command.

**Kubernetes:**
- **Say:** Kubernetes **manages lots of containers** across many servers. It decides where each one runs, **restarts it if it crashes**, **adds more copies when traffic grows**, and updates the app without downtime.

**One line to remember:** Docker **packs and runs** your app; Kubernetes **manages many of them** in production.

If you haven't used Kubernetes yourself:
> "I use Docker regularly. I haven't managed Kubernetes in production, but I know what it does and I'm happy to learn it."
