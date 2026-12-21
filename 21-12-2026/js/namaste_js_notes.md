# Namaste JavaScript (Akshay Saini): Interview Notes

Playlist: https://www.youtube.com/playlist?list=PLlasXeu85E9cQ32gLCvAvr9vNaUccPVNP
23 videos. 19 are real lessons; the other 4 are a trailer, a Q&A and two channel updates.

Legend: ✅ = checked against the transcript and/or the community notes (alok722/namaste-javascript-notes) · ⏭️ skipped (not a lesson)

| # | Video | Length | Status | Links to your other notes |
|---|---|---|---|---|
| 1 | Course trailer | 2:13 | ⏭️ | |
| 2 | Ep.1 How JS works & Execution Context | 4:54 | ✅ | |
| 3 | Ep.2 How JS code is executed & Call Stack | 23:42 | ✅ | |
| 4 | Ep.3 Hoisting (variables & functions) | 19:11 | ✅ | interview_qa_answers.md → Hoisting |
| 5 | Ep.4 How functions work & Variable Environment | 21:45 | ✅ | |
| 6 | Ep.5 Shortest JS program, window & `this` | 8:33 | ✅ | 16-12-2026/js/this_keyword.txt |
| 7 | Ep.6 undefined vs not defined | 11:01 | ✅ | |
| 8 | Ep.7 Scope chain, scope & lexical environment | 19:48 | ✅ | |
| 9 | Ep.8 let & const, Temporal Dead Zone | 21:41 | ✅ | interview_qa_answers.md → var vs let |
| 10 | Ep.9 Block scope & shadowing | 19:57 | ✅ | |
| 11 | Q&A (Diwali special) | 14:22 | ⏭️ | |
| 12 | Ep.10 Closures | 22:44 | ✅ | interview_qa_answers.md → Closures |
| 13 | Ep.11 setTimeout + closures interview question | 17:43 | ✅ | interview_qa_answers.md → setTimeout in a loop |
| 14 | Ep.12 Crazy JS interview ft. closures | 32:45 | ✅ | |
| 15 | 50k subscribers party | 0:54 | ⏭️ | |
| 16 | Ep.13 First-class functions & anonymous functions | 22:30 | ✅ | |
| 17 | Ep.14 Callback functions & event listeners | 23:26 | ✅ | |
| 18 | Ep.15 Async JS & event loop from scratch | 41:45 | ✅ | 14-12-2026/js, 15-12-2026/js |
| 19 | Ep.16 JS engine & V8 architecture | 28:30 | ✅ | |
| 20 | Ep.17 Trust issues with setTimeout | 26:11 | ✅ | |
| 21 | Ep.18 Higher-order functions & functional programming | 24:03 | ✅ | |
| 22 | Ep.19 map, filter & reduce | 37:42 | ✅ | interview_qa_answers.md → map, filter, reduce |
| 23 | Life update (200k subscribers) | 9:03 | ⏭️ | |

---

## Video 1: Course trailer (2:13) ⏭️

**What it is:** a short intro to the course, with no technical content to revise.

**The only useful takeaways:**
- The course is about **how JavaScript works behind the scenes**: what the JS engine actually does when your code runs.
- It calls out the topics most developers get wrong in interviews: **closures, prototypes, the event loop and async/await**.
- Advice: watch the episodes **in order**, because each one builds on the last.

**Interview questions from this video:** none.

---

## Ep.1 How JavaScript Works & Execution Context (4:54) ✅

**Core idea:** *Everything in JavaScript happens inside an Execution Context.*

**Execution Context = a big box with 2 parts:**

| Part | Also called | What it holds |
|---|---|---|
| **Memory component** | **Variable Environment** | Variables and functions stored as key-value pairs (`a: 10`, `fn: {...code}`) |
| **Code component** | **Thread of Execution** | Where code runs, one line at a time |

**JS is a synchronous, single-threaded language:**
- **Single-threaded:** runs one command at a time.
- **Synchronous:** in a fixed order. It moves to the next line only after the current one finishes.
- "So how does async/AJAX work?" The engine itself is single-threaded; async comes from the browser/Node environment (covered in Ep.15).

**Interview Q&A**
- *Is JS synchronous or asynchronous?* → JS itself is **synchronous and single-threaded**. Async behaviour comes from the runtime (Web APIs / libuv) plus the event loop.
- *What is an execution context?* → The environment where JS code is evaluated and run: a memory part (variable environment) plus a code part (thread of execution).

---

## Ep.2 How JS Code Is Executed & the Call Stack (23:42) ✅

**Core idea:** When you run a JS program, a **Global Execution Context (GEC)** is created, in **2 phases**.

**Phase 1: Memory Creation phase.** JS scans the whole code *before running anything*:
- Variables (`var`) → get memory with the placeholder **`undefined`**.
- Function declarations → the **whole function code** is stored in memory.

**Phase 2: Code Execution phase.** Runs line by line:
- Assignments replace `undefined` with real values.
- **Function invocation** (`fn()`) → a **brand-new execution context** is created *for that function*, again with the same 2 phases:
  - Phase 1: parameters and local variables get `undefined`.
  - Phase 2: the **argument** value is put into the **parameter**, then the body runs.
- **`return`** → hands control (and the value) back to the context that called the function. Then **that function's execution context is deleted**.
- When the whole program finishes, the GEC is deleted too.

```js
var n = 2;
function square(num) {
    var ans = num * num;
    return ans;
}
var square2 = square(n);   // new EC → num=2, ans=4 → returns 4 → EC deleted
var square4 = square(4);   // new EC → num=4, ans=16 → returns 16 → EC deleted
```
Phase 1 memory: `n: undefined, square: {whole fn}, square2: undefined, square4: undefined`.

**Parameter vs argument:** in `function square(num)`, `num` is the **parameter**. In `square(n)`, `n` is the **argument**.

**Call Stack:** how JS manages all these contexts being created and deleted.
- The GEC sits at the **bottom**.
- A function call → its EC is **pushed**. The function returns → its EC is **popped**, and control goes back to the context below.
- When the program ends, the stack is empty.
- **The call stack maintains the order of execution of execution contexts.**
- Other names for it: Execution Context Stack, Program Stack, Control Stack, Runtime Stack, Machine Stack.

**Interview Q&A**
- *What happens when you run a JS program?* → A GEC is created and pushed on the call stack; memory creation phase, then code execution phase; each function call gets its own EC, pushed and popped.
- *What is the call stack?* → A stack that tracks which execution context is currently running.
- *What causes "Maximum call stack size exceeded"?* → Too many nested calls (usually recursion without a base case) keep pushing ECs until the stack overflows.

---

## Ep.3 Hoisting: Variables & Functions (19:11) ✅

**Core idea:** Hoisting is the reason you can access variables and functions **before** the line where they're declared, without an error. It happens **because of the memory creation phase** (Ep.2), not because JS "moves code to the top".

```js
getName();              // "Namaste JavaScript": works
console.log(x);         // undefined
console.log(getName);   // prints the whole function

var x = 7;
function getName() { console.log("Namaste JavaScript"); }
```
- `x` was given `undefined` in phase 1, so logging it early gives `undefined`.
- `getName` was stored as the full function in phase 1, so calling it early works.

**`undefined` vs `not defined`:**
- **`undefined`:** memory exists for the variable, but no value has been assigned yet.
- **`not defined`:** the variable was **never declared** anywhere, so there's no memory for it → `ReferenceError: x is not defined`.

**Function expressions and arrow functions are hoisted like variables:**
```js
getName();   // TypeError: getName is not a function
var getName = () => { console.log("hi"); };      // arrow fn
var getName2 = function () { console.log("hi"); }; // function expression
```
In phase 1 both get `undefined`, because they're variables. **Only function declarations** (`function getName() {}`) are stored in full.

**Seeing it yourself:** Chrome DevTools → Sources → put a breakpoint on line 1 → the Scope panel already shows `x: undefined` and `getName: f` *before any code runs*. The Call Stack panel shows `(anonymous)` = the GEC, with each function call pushed on top of it.

**Interview Q&A**
- *What is hoisting?* → Don't say "JS moves code to the top". Say: "Before execution, during the memory creation phase of the execution context, JS allocates memory for all variables and functions. `var` gets `undefined` and function declarations get their full code. That's why they can be accessed before their declaration line."
- *Why does calling an arrow function before its definition fail?* → It's stored in a variable, which is `undefined` in phase 1 → "is not a function" (or a TDZ error with `let`/`const`, see Ep.8).

---

## Ep.4 How Functions Work & the Variable Environment (21:45) ✅

**Core idea:** Every function call gets its **own execution context with its own memory (variable environment)**. Variables with the same name in different functions **don't affect each other**.

```js
var x = 1;
a();
b();
console.log(x);

function a() { var x = 10; console.log(x); }
function b() { var x = 100; console.log(x); }
// Output: 10, 100, 1
```

**Step by step:**
1. GEC phase 1: `x: undefined`, `a: {fn}`, `b: {fn}`. The GEC is pushed on the call stack.
2. `x = 1` in global memory.
3. `a()` → new EC pushed. Its *own* `x` is `undefined`, then `10`. `console.log(x)` looks in **local memory first** and finds 10. Then the EC is popped and deleted.
4. `b()` → same thing with its own `x = 100` → logs 100 → popped.
5. Back in the GEC: `console.log(x)` finds the global `x = 1`.
6. The program ends and the GEC is popped. The stack is empty.

**Key points:**
- Each EC is an **independent little environment**: the `x` inside `a` is a completely separate variable from the global `x`.
- JS looks up a variable in the **current (local) memory first**. What happens when it isn't found there is the scope chain (Ep.7).
- In DevTools, while paused inside `a`, the Scope panel shows both **Local** (`x: undefined/10`) and **Global** (`x: 1`).
- This is the foundation for scope and closures.

**Interview Q&A**
- *Same variable name in the global scope and inside a function: what gets printed?* → Each function has its own variable environment, so the local `x` shadows the global one inside the function. The global one is unchanged.
- *What happens to a function's local variables after it returns?* → Its execution context is popped off the call stack and its memory is gone, **unless** an inner function still references them (closures, Ep.10).

---

## Ep.5 Shortest JS Program, `window` & `this` (8:33) ✅

**Core idea:** the **shortest JS program is an empty file**. Even with no code, the JS engine still sets up:
1. A **Global Execution Context**.
2. A **global object**: `window` in browsers.
3. The **`this`** keyword. At the global level, **`this === window`** (in a browser).

**Global object:**
- Every JS engine (V8 in Chrome, SpiderMonkey in Firefox, etc.) must create a global object. Its name depends on where JS runs:
  - **browser** → `window`
  - **Node.js** → `global`
  - **anywhere** → `globalThis` (the standard name, works in both)
- It comes with lots of built-ins (`setTimeout`, `console`, `localStorage`…).

**Global space:** any code **not inside a function**.
- `var` variables and function declarations in the global space get **attached to the global object**:
```js
var a = 10;
function b() {}
console.log(window.a);  // 10
console.log(this.a);    // 10
console.log(a);         // 10: if you don't say which object, JS assumes the global one
```
- Variables declared *inside* a function are **not** attached to `window`.
- Only `var` and function declarations get attached. `let`/`const` at the top level are global but live in a separate "Script" space, not on `window` (Ep.8).

**Node.js gotchas (useful for you as a Node dev):** in a CommonJS module file:
- The top-level `this` is `module.exports` (an empty `{}`), **not** `global`.
- A top-level `var` stays inside the module; it does **not** become `global.a`.
- In an ES module (`.mjs` / `"type": "module"`), the top-level `this` is `undefined`.

**Interview Q&A**
- *What is the shortest JS program?* → An empty file. The engine still creates the GEC, the global object (`window`) and `this`.
- *What is `this` at the global level?* → The global object (`window` in browsers). In strict-mode *functions*, `this` is `undefined`.
- *Difference between `window`, `global` and `globalThis`?* → They're the same idea in different environments; `globalThis` works everywhere.

---

## Ep.6 `undefined` vs `not defined` (11:01) ✅

**Core idea:** `undefined` is a **special placeholder value** that JS puts in variables during the memory creation phase.

| | `undefined` | `not defined` |
|---|---|---|
| Meaning | Memory is allocated but no value has been assigned yet | No memory at all: the variable was never declared |
| Result | The value `undefined` | `ReferenceError: x is not defined` |

```js
console.log(a);   // undefined   (memory exists, placeholder value)
var a = 7;
console.log(a);   // 7
console.log(x);   // ReferenceError: x is not defined (never declared)
```

**Key points:**
- **`undefined` ≠ empty.** It's a real value that takes up memory, kept there until the variable gets a real value.
- A variable declared but never assigned stays `undefined` for the whole program. You can check with `if (a === undefined)`.
- **JS is loosely (weakly) typed:** a variable isn't tied to one type. The same variable can hold `undefined`, then `10`, then `"hello world"`.
  - "Weak" doesn't mean bad. The engine handles type changes (coercion) behind the scenes.
- **Bad practice: `a = undefined;`** It's allowed, but `undefined` is meant to signal "never assigned". If you want "intentionally empty", use **`null`**.

**Interview Q&A**
- *undefined vs not defined?* → Table above. Mention the memory creation phase.
- *undefined vs null?* (common follow-up) → `undefined` = not assigned yet (set by JS). `null` = intentionally empty (set by you). `typeof undefined` is `"undefined"`, while `typeof null` is `"object"` (a historical bug). `null == undefined` is true, but `null === undefined` is false.
- *Is JS statically or dynamically typed?* → Dynamically / loosely typed.

---

## Ep.7 Scope, Lexical Environment & the Scope Chain (19:48) ✅

**Scope:** where you can access a variable or function in your code. Two ways to ask about it:
- "What is the scope of `b`?" → where can `b` be used?
- "Is `b` in the scope of `c`?" → can `c` use `b`?

**Scope depends on the lexical environment.**

The episode builds up through four cases:
1. A function reads a global `var b = 10` → `10`. A function can see globals.
2. A function nested inside another (`c` inside `a`) reads the same global → `10`. Nesting doesn't block access to globals.
3. `c` declares its own `var b = 100` → `100`. The local variable wins over the global one.
4. The variable lives inside `a`, and the global code tries to read it → error (below).

```js
function a() {
    var b = 10;
    c();
    function c() {
        console.log(b);   // 10: c can see a's variables
    }
}
a();
console.log(b);           // ReferenceError: b is not defined (b lives inside a)
```

**Lexical environment = local memory + a reference to the lexical environment of its *lexical parent*.**
- **"Lexical"** = where the code *physically sits* in the source. `c` is written inside `a`, so `c`'s lexical parent is `a`. `a` is written in the global space, so `a`'s lexical parent is global.
- Whenever an execution context is created, a lexical environment is created with it.
- The global lexical environment's outer reference points to **`null`**.

**Scope chain:** the chain of lexical environments linked through those parent references.
- To find a variable, JS checks **local memory** → if it's not there, the **parent's lexical environment** → then *its* parent → … → global → `null`.
- If it reaches `null` without finding the variable → `ReferenceError: x is not defined` ("not in scope").
- Lookup only goes **outward (inner → outer)**, never inward. That's why the global code can't see `b` inside `a`.

**In DevTools:** pause inside `c` → the Scope panel shows **Local** (c), **Closure (a)** (`b: 10`) and **Global**. The "Closure" entry is the parent's lexical environment, and it's the first hint of closures (Ep.10).

**Interview Q&A**
- *What is lexical environment?* → "Local memory plus a reference to the lexical environment of its lexical parent, i.e. where the function is written in the code."
- *What is the scope chain?* → The chain of lexical environments that JS walks outward to resolve a variable.
- *Lexical (static) scope vs dynamic scope?* → JS uses **lexical scope**: what a function can access depends on **where it's written**, not where it's called.

---

## Ep.8 `let` & `const`, Temporal Dead Zone (21:41) ✅

**Core idea:** **`let` and `const` ARE hoisted**, but differently from `var`:
- **`var`:** memory in the **global object** (attached to `window`), initialised to `undefined`.
- **`let` / `const`:** memory in a **separate space** (DevTools shows it as **"Script"** scope, not "Global"). They are **not** attached to `window`, and you **can't access them until they're initialised**.

```js
console.log(b);  // undefined
console.log(a);  // ReferenceError: Cannot access 'a' before initialization
let a = 10;
var b = 100;

window.b;        // 100
window.a;        // undefined: let isn't put on window (same as window.x for an x that was never declared)
```
(Remove the `console.log(a)` line and the rest runs: `undefined`, then `window.b` → 100, `window.a` → undefined. `this.a`/`this.b` at the global level behave the same as `window.a`/`window.b`.)

**Temporal Dead Zone (TDZ):** the time from when a `let`/`const` variable is hoisted until the line where it's given a value. Touching it during the TDZ → `ReferenceError`.

**Three different errors to know:**

| Error | When | Example |
|---|---|---|
| **ReferenceError** | Accessing a variable in its TDZ, or one that was never declared | `console.log(a); let a = 1;` → "Cannot access 'a' before initialization"; `console.log(x)` → "x is not defined" |
| **SyntaxError** | Code is invalid, so **nothing in the file runs** | `let a = 1; let a = 2;` or `let a = 1; var a = 2;` (same scope) → "Identifier 'a' has already been declared"; `const b; b = 10;` → "Missing initializer in const declaration" |
| **TypeError** | Doing something not allowed with a valid variable | `const b = 1; b = 2;` → "Assignment to constant variable" |

**Strictness:** `var` (most relaxed: redeclare and reassign) < `let` (reassign, but no redeclare in the same scope) < `const` (must be initialised on the same line; no reassign, no redeclare).
```js
let a;
a = 10;
console.log(a);  // 10: let can be declared and assigned on different lines

const b = 100;
b = 1000;        // TypeError: Assignment to constant variable.
```

**Best practice:**
1. Use **`const`** by default.
2. Use **`let`** when the value has to change.
3. **Avoid `var`.**
4. To avoid TDZ errors, **put declarations and initialisations at the top** of their scope ("shrink the TDZ to zero").

**Interview Q&A**
- *Are let and const hoisted?* → **Yes.** They're hoisted, but kept in a separate memory space and left uninitialised, so they sit in the TDZ until their line runs. Answering "no" is a common mistake.
- *What is the TDZ?* → The time from hoisting until initialisation, when accessing the variable throws a ReferenceError.
- *Can you change an object declared with const?* (follow-up) → Yes, its properties. `const` stops **reassigning the variable**, not changing the object it points to. Use `Object.freeze` for that (shallow).

---

## Ep.9 Block Scope & Shadowing (19:57) ✅

**Block (= compound statement):** a pair of `{ }` that **groups several statements into one**, so you can use them where JS expects a single statement.
```js
if (true) console.log("one statement is fine");
if (true) { const x = 1; console.log(x); }  // a block lets you use many
```

**Block scope:** variables and functions you can access *inside* the block.
- **`let` and `const` are block-scoped.** They live in a separate **"Block"** memory space and disappear after the block.
- **`var` is NOT block-scoped.** It's function-scoped, or global if not inside a function.

```js
{
    var a = 10;    // global scope (or the enclosing function's)
    let b = 20;    // Block scope
    const c = 30;  // Block scope
}
console.log(a);  // 10
console.log(b);  // ReferenceError: b is not defined
```

**Shadowing:** a variable inside a block with the **same name** as one outside it hides (shadows) the outer one inside that block.
```js
var a = 100;
{ var a = 10; }
console.log(a);  // 10: var "shadowed" AND overwrote it (same global memory)

let b = 100;
{ let b = 20; console.log(b); }  // 20
console.log(b);  // 100: the block's b is a different variable (Block vs Script scope)
```
The same applies to function scope: a `let`/`const` inside a function doesn't touch the outer one.
```js
const c = 100;
function x() {
    const c = 10;
    console.log(c);  // 10
}
x();
console.log(c);      // 100
```

**Illegal shadowing:**
```js
let a = 20;
{ var a = 20; }   // SyntaxError: Identifier 'a' has already been declared
```
- **`var` inside a block** can't shadow a `let` outside, because the `var` would leak out of the block into the same scope as the `let`.
- **`let` shadowing a `var`** is fine.
- **`var` inside a *function*** shadowing an outer `let` is fine, because the function boundary stops the `var` escaping.

**Other points:**
- Blocks follow the **lexical scope chain** too: an inner block can see the outer block's `let`/`const`, which can see the script's, and so on.
- Arrow functions follow exactly the **same scope rules** as normal functions.

**Interview Q&A**
- *What is a block?* → `{ }` grouping several statements where JS expects one (a compound statement).
- *What is block scope?* → `let`/`const` declared in a block are only reachable inside it.
- *What is shadowing? What is illegal shadowing?* → Examples above. Explain the *why*: a `var` would escape the block into the same scope as the `let`.
- *Output: `var` in a block vs `let` in a block?* → `var` changes the outer variable; `let` creates a new one.

---

## Ep.10 Closures (22:44) ✅

**Definition:** a **closure is a function bundled together with its lexical environment**. A function remembers the variables of the place where it was *written*, even when it's run somewhere else later.

```js
function x() {
    var a = 7;
    function y() {
        console.log(a);
    }
    return y;          // return the function itself, not a call
}
var z = x();           // x() has finished; its execution context is gone from the call stack
console.log(z);        // function y (the browser console shows its code; Node shows [Function: y])
z();                   // 7: y still remembers `a` through its closure
```
- When `y` is returned, the **whole closure** (function `y` + its lexical scope) goes into `z`. Wherever `z` is called later, it still remembers `a`.

**Key points:**
- In JS, functions are values. You can return them, pass them, assign them (Ep.13).
- When `y` is returned, it isn't just the function code. It **carries its lexical environment (scope) with it**.
- It remembers a **reference** to the variable, **not a copy of its value**:
```js
function x() {
    var a = 7;
    function y() { console.log(a); }
    a = 100;
    return y;
}
x()();   // 100: y sees the latest value of `a`
```
- Closures work through **several levels**: an inner function can reach its parent's and grandparent's variables (the scope chain from Ep.7).
```js
function z() {
    var b = 900;
    function x() {
        var a = 7;
        function y() { console.log(a, b); }
        y();
    }
    x();
}
z();   // 7 900
```

**Uses of closures (good list to say in an interview):**
- **Module design pattern** / data privacy (encapsulation)
- **Currying**
- Functions like **`once`**
- **Memoization** (caching results)
- **Keeping state in async code**: `setTimeout` callbacks, event handlers
- Iterators, **debounce/throttle**

**Disadvantages:** over-consumption of memory (closed-over variables aren't garbage-collected), memory leaks, and in the worst case a frozen browser. More in Ep.12.

**Interview Q&A**
- *What is a closure?* → "A function along with its lexical scope bundled together. An inner function keeps access to its outer function's variables even after the outer function has returned." Then show the `x`/`y` example.
- *Does a closure capture the value or the variable?* → The **variable (reference)**, so it sees later changes.

---

## Ep.11 setTimeout + Closures Interview Question (17:43) ✅

**Part 1: setTimeout doesn't pause JS.**
```js
function x() {
    var i = 1;
    setTimeout(function () { console.log(i); }, 3000);
    console.log("Namaste JavaScript");
}
x();
// "Namaste JavaScript" right away, then 1 after 3 seconds
```
- `setTimeout` **takes the callback, attaches a timer, stores it somewhere, and JS moves on immediately**. "Time, tide and JavaScript wait for none."
- When the timer expires, the callback is put back on the call stack and runs. (The full mechanism is the event loop, Ep.15.)
- The callback **forms a closure**, so it remembers `i` even though `x` has finished.

**Part 2: the classic question.** "Print 1, 2, 3, 4, 5, each after 1, 2, 3, 4, 5 seconds."
```js
function x() {
    for (var i = 1; i <= 5; i++) {
        setTimeout(function () { console.log(i); }, i * 1000);
    }
    console.log("Namaste JavaScript");
}
x();
// Namaste JavaScript, then 6 6 6 6 6 (one per second)
```
**Why 6?**
1. All 5 callbacks close over **the same `i`**. `var` is function-scoped, so there's only one variable, and closures hold a *reference*.
2. JS doesn't wait for the timers. The loop finishes instantly, leaving `i = 6`.
3. When the timers fire, all of them read the same `i`, which is now 6.

**Fix 1: use `let`.** `let` is block-scoped, so **every iteration gets a new `i`**, and each callback closes over its own copy:
```js
for (let i = 1; i <= 5; i++) {
    setTimeout(function () { console.log(i); }, i * 1000);
}
// 1 2 3 4 5
```

**Fix 2: the interviewer says "you must use `var`"** → create a fresh scope per iteration with a function (closure):
```js
for (var i = 1; i <= 5; i++) {
    function close(x) {                     // x is a new variable on every call
        setTimeout(function () { console.log(x); }, x * 1000);
    }
    close(i);
}
// 1 2 3 4 5
```
(An IIFE `(function (x) { … })(i)` does the same thing.)

**Interview Q&A**
- *Explain the output with `var` and with `let`.* → Shared reference vs a new binding per iteration, plus the fact that JS doesn't wait for timers.
- *Fix it without `let`.* → Wrap it in a function and pass `i` as an argument, so each call has its own copy.

---

## Ep.12 Crazy JS Interview ft. Closures (32:45) ✅

The episode acts out a mock interview, with follow-up questions getting harder.

**1. "What is a closure?"** → A function along with a reference to its outer (lexical) environment (Ep.10). Show it with an example:
```js
function outer() {
    var a = 10;
    function inner() { console.log(a); }
    return inner;
}
outer()();   // 10: the first () returns inner, the second () calls it
```

**2. Follow-ups: the interviewer tweaks the example step by step.** Each one still forms a closure:

| Tweak | Output | Why |
|---|---|---|
| Move `var a = 10` **below** `inner` | `10` | The order doesn't matter: the closure holds a reference to the outer scope, not a snapshot. |
| Change `var` to **`let`** | `10` | `let` variables are closed over the same way. |
| Add a **parameter**: `outer(str)`, log `a, str` | `10 Hello There` | Parameters are part of the outer function's scope, so they're in the closure too. |
| Wrap it all in **`outest()`** with `var c = 20` | `10 20 Hello There` | Closures reach every level up the scope chain. |
| Add a **conflicting global** `let a = 100` | still `10 20 Hello There` | The nearest `a` in the scope chain wins. |

```js
function outest() {
    var c = 20;
    function outer(str) {
        let a = 10;
        function inner() {
            console.log(a, c, str);
        }
        return inner;
    }
    return outer;
}
let a = 100;                         // global a, a different variable
outest()("Hello There")();           // 10 20 Hello There
```
- If `outer` had no `a`, lookup would continue up the chain and print the global `100`. If there were no `a` anywhere → ReferenceError.

**3. "Advantages of closures?"**
- Module pattern, currying, memoize, once, setTimeout.
- **Data hiding and encapsulation.** The episode builds it up in steps:
```js
// Step 1: global counter. Anyone can read or change count.
var count = 0;
function increment() { count++; }

// Step 2: move count inside a function and return the incrementer.
function counter() {
    var count = 0;                   // private now: `count` from outside → ReferenceError
    return function increment() {
        count++;
        console.log(count);
    };
}
var counter1 = counter();
counter1();                          // 1
counter1();                          // 2
var counter2 = counter();            // a brand-new closure with its own count
counter2();                          // 1: doesn't affect counter1
```
Step 2 doesn't scale (how do you add decrement?), so step 3 uses a **constructor function**:
```js
function Counter() {                 // constructor function
    var count = 0;                   // private: can't be read or changed from outside
    this.incrementCounter = function () { count++; console.log(count); };
    this.decrementCounter = function () { count--; console.log(count); };
}
var counter1 = new Counter();
counter1.incrementCounter();         // 1
counter1.incrementCounter();         // 2
counter1.decrementCounter();         // 1
// count is not accessible directly → data privacy
// new Counter() again gives a separate, independent count
```

**4. "Disadvantages of closures?"**
- **Memory overuse.** Closed-over variables **aren't garbage-collected** while the closure is still referenced.
- With many closures, or long-lived closures (e.g. forgotten event listeners), this can cause **memory leaks** and even freeze the browser.

**5. "What is a garbage collector?"**
- The part of the JS engine that **frees memory that is no longer reachable**. JS manages memory for you; in languages like C/C++ you free it by hand.

**6. "How are closures related to garbage collection?"**
- Variables captured by a closure stay in memory, because they're still reachable through the closure.
- But modern engines like V8 are **smart**. They only keep the variables the inner function **actually uses**:
```js
function a() {
    var x = 0, z = 10;
    return function b() { console.log(x); };
}
var y = a();
y();   // x is kept (used by b); z can be garbage-collected (not used)
```

**Interview Q&A:** all of the above. The usual order: definition → example → tweak the example → advantages (show the counter) → disadvantages → GC → smart GC.

---

## Ep.13 First-Class Functions & Anonymous Functions (22:30) ✅

**Function statement (= function declaration):**
```js
function a() { console.log("a called"); }
```

**Function expression:** a function assigned to a variable, i.e. used as a value:
```js
var b = function () { console.log("b called"); };
```

**Statement vs expression: the difference is hoisting:**
```js
a();   // works: function statements are hoisted with their full code
b();   // TypeError: b is not a function (b is undefined until its line runs)
```

**Anonymous function:** a function with no name.
- `function () {}` **on its own is a SyntaxError**: "Function statements require a function name".
- Anonymous functions are used **where functions are used as values**: assigned to variables, passed as arguments (callbacks), returned from functions.

**Named function expression:**
```js
var b = function xyz() {
    console.log(xyz);   // works: xyz exists inside its own body
};
b();      // works
xyz();    // ReferenceError: xyz is not defined
```
`xyz` isn't created in the outer (global) scope. It's only a local name inside the function. This is a common output question.

**Parameters vs arguments:**
```js
function sum(param1, param2) { }   // param1, param2 = PARAMETERS (local variables/labels)
sum(1, 2);                         // 1, 2 = ARGUMENTS (the values you pass in)
```

**First-class functions:** functions in JS can be **used as values**:
- assigned to variables
- **passed as arguments** to other functions
- **returned** from other functions

That ability is what "first-class functions" means. "**Functions are first-class citizens**" means the same thing.
```js
var b = function (param1) {
    return function () { };   // returning a function
};
b(function () { });            // passing a function as an argument
```

**Other points:**
- With `let`/`const`, a function expression follows the same TDZ rules as any `let`/`const` variable (Ep.8).
- Arrow functions (ES6) can also be used to write function expressions.

**Interview Q&A**
- *What is an anonymous function?* → A function without a name. It can only be used as a value; on its own it's a SyntaxError.
- *Function statement vs expression vs declaration?* → Statement = declaration. An expression is a function assigned as a value. The key difference is **hoisting**.
- *What are first-class functions?* → The ability to treat functions as values: assign them, pass them as arguments, return them.
- *Output: calling the inner name of a named function expression from outside?* → ReferenceError.

---

## Ep.14 Callback Functions & Event Listeners (23:26) ✅

**Callback function:** a function **passed into another function as an argument**, to be called later. Possible because functions are first-class (Ep.13).
```js
setTimeout(function () { console.log("timer"); }, 5000);   // callback
function x(y) { console.log("x"); y(); }
x(function y() { console.log("y"); });
// x, y ... then "timer" after 5s
```
- **Callbacks are what give JS, a synchronous single-threaded language, access to the asynchronous world.** You hand a function to `setTimeout`, an event, or a request, and it gets called back later.
- Call stack view: `x` and then `y` are pushed and popped; the stack is empty; ~5s later the `setTimeout` callback appears on the stack (as `anonymous`) and runs.

**Callbacks to force an order** (each step starts only when the previous one calls back):
```js
function printStr(str, cb) {
    setTimeout(() => {
        console.log(str);
        cb();
    }, Math.floor(Math.random() * 100) + 1);   // random delay
}
printStr("A", () => {
    printStr("B", () => {
        printStr("C", () => {});
    });
});
// A B C: always in order, whatever the random delays
```
(Nest this deep enough and you get "callback hell", which is why promises exist.)

**Blocking the main thread:**
- There is **only one call stack**, also called the **main thread**. Everything on the page runs through it.
- If one function takes a long time (a heavy loop, big calculations), **nothing else can run**: clicks, rendering and timers all wait. The page freezes.
- **Never block the main thread.** Use async operations (callbacks, promises) for anything that takes time.

**Event listeners:**
```js
document.getElementById("clickMe").addEventListener("click", function xyz() {
    console.log("Button clicked");
});
```
- `xyz` is a callback. It runs **only when the event happens**.

**Event listener + closure.** Counting clicks with a global `let count = 0` works, but anyone can change `count`. The fix is to wrap it in a function so the counter is private:
```js
function attachEventListeners() {
    let count = 0;                           // private, not global
    document.getElementById("clickMe").addEventListener("click", function xyz() {
        console.log("Button clicked", ++count);
    });
}
attachEventListeners();
```
- `xyz` forms a **closure** over `count`. In DevTools → Elements → Event Listeners, you can see its scope with `count`.

**Garbage collection & removeEventListener:**
- Event listeners are **heavy**: each one keeps a closure (and its scope) in memory, even when nobody is clicking.
- That memory **can't be garbage-collected** while the listener is attached.
- So **remove listeners you no longer need** (`removeEventListener`), especially on pages with many elements (onClick, onHover, onScroll…). Otherwise the page gets slow.

**Interview Q&A**
- *What is a callback?* → A function passed as an argument to another function and called later. It's what lets JS do async work.
- *Why shouldn't you block the main thread?* → There's only one call stack; a long task freezes everything else.
- *Why remove event listeners?* → Their closures keep memory alive, which can cause memory leaks and slow pages.

---

## Ep.15 Async JavaScript & the Event Loop from Scratch (41:45) ✅

**JS engine vs browser:**
- The **call stack** (inside the JS engine) runs whatever comes into it, immediately. It has **no timer**: it doesn't wait for anything.
- The **browser** has the extra powers: timers, network requests, local storage, location, the DOM, Bluetooth…
- JS reaches these powers through **Web APIs**, available on the global object `window`:
  - `setTimeout`
  - **DOM APIs** (`document.…`)
  - `fetch`
  - `localStorage`
  - `console` (also a Web API, not part of JS itself!)
  - `location`

  You can write `setTimeout` instead of `window.setTimeout` because `window` is the global object.

**How `setTimeout` actually runs:**
```js
console.log("Start");
setTimeout(function cb() { console.log("Callback"); }, 5000);
console.log("End");
// Start, End, ... (5s) ... Callback
```
1. The GEC is pushed and `Start` is logged.
2. `setTimeout` **registers `cb` in the Web API environment** and starts a 5s timer. JS moves on at once.
3. `End` is logged. The GEC finishes and is popped. **The call stack is empty.**
4. The timer expires → `cb` moves into the **Callback Queue** (also called the task queue).
5. The **Event Loop** sees the call stack is empty → takes `cb` from the queue → **pushes it onto the call stack** → `Callback` is logged.

**Event Loop:** its only job is to **keep watching the call stack and the queues**. When the call stack is empty, it moves the next waiting callback onto the stack.

**Event listeners work the same way:** `addEventListener("click", cb)` registers `cb` in the Web API environment, where it stays until removed. Each click → `cb` goes into the callback queue → the event loop pushes it when the stack is free.

**Why do we need a queue?** If the user clicks 5 times quickly, 5 callbacks have to wait their turn, in order.

**fetch & the Microtask Queue:**
```js
console.log("Start");
setTimeout(function cbT() { console.log("CB Timeout"); }, 5000);
fetch("https://api.netflix.com").then(function cbF() { console.log("CB Netflix"); });  // response takes ~2s
// ...millions of lines of code that take longer than 5s...
console.log("End");
// Start, End, CB Netflix, CB Timeout
```
- `fetch` registers `cbF` in the Web API environment and makes the network request.
- When the response arrives, **`cbF` goes to the Microtask Queue, not the callback queue**.
- By the time the long synchronous code finishes, the timer has also expired, so `cbT` is waiting in the callback queue too.
- **The microtask queue has higher priority.** The event loop runs *all* microtasks before taking anything from the callback queue, so `CB Netflix` prints before `CB Timeout`.

**What goes where:**

| Microtask Queue (higher priority) | Callback / Task Queue |
|---|---|
| **Promise callbacks** (`.then/.catch/.finally`, code after `await`) | `setTimeout`, `setInterval` callbacks |
| **MutationObserver** callbacks | DOM event callbacks (click, etc.) |
| (`queueMicrotask`) | |

**Starvation:** if microtasks keep creating more microtasks, the callback queue **never gets a turn**. This is called starvation of the callback queue.

**Questions answered at the end of the episode:**
- *When does the event loop start?* It's always running: an almost-infinite loop doing its one job.
- *Do synchronous callbacks (the ones passed to `map`, `filter`, `reduce`) go to the Web API environment?* **No.** Only async callbacks go through Web APIs and the queues.
- *What does the Web API environment store?* The callback itself; a reference to it is put in the queue. Event-listener callbacks **stay** there until removed, which is why you should remove unused listeners so the garbage collector can free them.
- *Does `setTimeout(cb, 0)` run immediately?* No. `cb` still has to wait for the call stack to be empty (Ep.17).

**Node.js note (your stack):** Node has the same idea, with libuv phases (timers → poll → check), plus `process.nextTick`, which runs even before promise microtasks. Your notes: `14-12-2026/js/tricky_output.js` and `15-12-2026/js`. That file already links this video.

**Interview Q&A**
- *How does async JS work if JS is single-threaded?* → The runtime (browser Web APIs / Node's libuv) does the waiting. Callbacks come back through queues, and the event loop pushes them onto the call stack when it's empty.
- *What is the event loop?* → It constantly checks: if the call stack is empty, it moves the next microtask (or, once there are none, the next task) onto the stack.
- *Microtask queue vs callback queue?* → Promises/MutationObserver go to the microtask queue, which always drains first. Timers and events go to the task queue.
- *What is starvation?* → Microtasks endlessly creating microtasks, so tasks never run.

---

## Ep.16 JS Engine & Google's V8 Architecture (28:30) ✅

**JS Runtime Environment (JRE):** why JS runs everywhere (browsers, servers with Node, smart watches…). A JRE is a container with:
- the **JS engine** (the heart)
- **Web APIs** / environment APIs
- the **event loop**
- the **callback queue** and **microtask queue**

Browsers have a JRE. **Node.js is also a JRE**, with different APIs: no DOM, but `fs`, `http`… Some APIs exist in both, e.g. `setTimeout` and `console`, with different implementations.

**JS engines:** they follow the **ECMAScript** standard.
- **V8:** Chrome, **Node.js**, Deno.
- **SpiderMonkey:** Firefox. The **first JS engine**, made by JS's creator Brendan Eich.
- **JavaScriptCore:** Safari.
- **Chakra:** Internet Explorer and the old (pre-2020) Edge. Today's Edge is Chromium-based and uses **V8**.

A JS engine is **not a machine**. It's just a program, e.g. V8 is written in C++. It takes high-level JS code and turns it into low-level machine code.

**The engine pipeline: Parsing → Compilation → Execution**
1. **Parsing:** code is broken into **tokens** (`let a = 7` → `let`, `a`, `=`, `7`). The **syntax parser** turns them into an **AST (Abstract Syntax Tree)**, a JSON-like tree of nodes with `type`, `start`, `end`, `body`… Try astexplorer.net.
2. **Compilation: JIT (Just-In-Time).** Uses an **interpreter and a compiler together**, and compilation and execution go hand in hand:
   - The **interpreter** takes the AST, turns it into bytecode and starts running it quickly.
   - At the same time, the **compiler optimises** the code that runs often ("hot" code) while it's running.
   - So "is JS interpreted or compiled?" → **it depends on the engine**. Early engines were pure interpreters; modern engines use **JIT**, so the episode's answer to "does JS compile?" is **yes**.
3. **Execution:** uses the **memory heap** (where objects and functions live) and the **call stack**.
   - The **garbage collector** frees unreachable memory using the **Mark & Sweep** algorithm.

**V8 specifically:**
- **Ignition** = the interpreter: AST → **bytecode** → runs it.
- **TurboFan** = the optimising compiler: turns hot bytecode into **optimised machine code**. If its assumptions break (e.g. a variable's type changes), it **deoptimises** back to bytecode.
- **Orinoco** = the garbage collector.
- Other optimisations: **inlining**, **inline caching**, **copy elision**.

**Interview Q&A**
- *What is a JS runtime?* → Engine + APIs + event loop + queues. Browsers and Node are both runtimes.
- *Is JS interpreted or compiled?* → Modern engines use **JIT compilation**: an interpreter plus an optimising compiler.
- *What happens inside V8 when code runs?* → Parse to an AST → Ignition makes bytecode and runs it → TurboFan optimises hot code → execution uses the call stack and heap; the GC uses mark-and-sweep.
- *Name some JS engines.* → V8, SpiderMonkey, JavaScriptCore, Chakra.

---

## Ep.17 Trust Issues with setTimeout() (26:11) ✅

**Core idea:** `setTimeout(cb, 5000)` does **NOT guarantee** that `cb` runs after exactly 5 seconds. It guarantees **at least** 5 seconds. Its callback can only run once the **call stack is empty**.

```js
console.log("Start");
setTimeout(function cb() { console.log("Callback"); }, 5000);
console.log("End");

// Block the main thread for 10 seconds
let startDate = new Date().getTime();
let endDate = startDate;
while (endDate < startDate + 10000) {
    endDate = new Date().getTime();
}
console.log("While expires");
// Start, End, (10s later) While expires, Callback  ← ran after ~10s, not 5s
```
(The episode describes the blocking part as "millions of lines of code that take 10 seconds"; the `while` loop above simulates that.)

**Why:**
- After 5s the timer expires and `cb` sits in the callback queue.
- But the GEC is still busy running the `while` loop, so the call stack isn't empty.
- The event loop can't push `cb` until the loop ends (~10s).

This is the "concurrency model" of JS: one call stack, so a long task delays everything else. **Again: don't block the main thread.**

**`setTimeout(cb, 0)`:**
```js
console.log("Start");
setTimeout(function cb() { console.log("Callback"); }, 0);
console.log("End");
// Start, End, Callback
```
- Even with 0ms, `cb` still goes through the Web API → callback queue → event loop. So it runs **after all the synchronous code**.
- **Use it to defer less-important work** until the current code has finished.

**Interview Q&A**
- *Does `setTimeout(fn, 1000)` run after exactly 1 second?* → No. At least 1 second. It waits for the call stack to be empty, and microtasks run first.
- *What does `setTimeout(fn, 0)` do?* → It defers `fn` until the current synchronous code (and microtasks) are done.
- *Output question:* sync logs first → promise callbacks → timeout callbacks (see `interview_qa_answers.md` → Output questions).

---

## Ep.18 Higher-Order Functions & Functional Programming (24:03) ✅

**Higher-order function (HOF):** a function that **takes another function as an argument** or **returns a function**. The function you pass in is the **callback**.
```js
function x() { console.log("Hi"); }
function y(x) { x(); }     // y is a higher-order function, x is the callback
y(x);                      // Hi
```

**The classic interview example: from repetitive code to a HOF.** "Given an array of radii, calculate the areas":
```js
const radius = [1, 2, 3, 4];

// ❌ Repetitive: works, but the next requirement (circumference) means copying
// the whole function and changing one line. That breaks DRY.
const calculateArea = function (radius) {
    const output = [];
    for (let i = 0; i < radius.length; i++) output.push(Math.PI * radius[i] * radius[i]);
    return output;
};
const calculateCircumference = function (radius) {
    const output = [];
    for (let i = 0; i < radius.length; i++) output.push(2 * Math.PI * radius[i]);
    return output;
};

// ✅ Functional: separate the LOGIC from the LOOP (DRY principle)
const area = (r) => Math.PI * r * r;
const circumference = (r) => 2 * Math.PI * r;
const diameter = (r) => 2 * r;

const calculate = function (arr, logic) {      // higher-order function
    const output = [];
    for (let i = 0; i < arr.length; i++) output.push(logic(arr[i]));
    return output;
};
calculate(radius, area);
calculate(radius, diameter);
```
- `calculate` works **exactly like `map`**: `radius.map(area)` gives the same result.

**Polyfill-style twist:** put it on `Array.prototype`, so every array can use it like `.map`:
```js
Array.prototype.calculate = function (logic) {
    const output = [];
    for (let i = 0; i < this.length; i++) output.push(logic(this[i]));
    return output;
};
radius.calculate(area);
```
(In real code, don't add things to built-in prototypes. It's only for understanding and interviews.)

**Functional programming ideas shown here:**
- Small, **reusable, modular** functions (`area`, `diameter`).
- **Pass functions as arguments** (callbacks/HOFs).
- **Pure functions** (same input → same output, no side effects).
- **Don't repeat yourself.**

**Interview Q&A**
- *What is a higher-order function?* → A function that takes and/or returns a function. Examples: `map`, `filter`, `reduce`, `setTimeout`, `addEventListener`.
- *Write a polyfill for map* (common follow-up):
```js
Array.prototype.myMap = function (cb) {
    const out = [];
    for (let i = 0; i < this.length; i++) out.push(cb(this[i], i, this));
    return out;
};
```

---

## Ep.19 map, filter & reduce (37:42) ✅

All three are **higher-order functions** on arrays. They take a callback and **return something new without changing the original array**.

**`map`: transform every element** (1 to 1, same length):
```js
const arr = [5, 1, 3, 2, 6];
arr.map(x => x * 2);            // [10, 2, 6, 4, 12]  (double)
arr.map(x => x * 3);            // [15, 3, 9, 6, 18]  (triple)
arr.map(x => x.toString(2));    // ["101","1","11","10","110"]  (binary)
```
Read it as "map each x to …". You can pass a named function (`arr.map(double)`), a function expression, or an arrow function. They're all the same thing.

**`filter`: keep only elements whose callback returns true:**
```js
arr.filter(x => x % 2);         // [5, 1, 3]  odd
arr.filter(x => x % 2 === 0);   // [2, 6]     even
arr.filter(x => x > 4);         // [5, 6]
```

**`reduce`: go through all elements and come up with ONE value** (the name is confusing; it's really "combine into one").
- Callback parameters: **`(acc, curr)`**:
  - `acc` = **accumulator**, the result being built up.
  - `curr` = the current element.
- **Second argument = the starting value of the accumulator.**
```js
// Sum (compare with a normal loop: acc = sum, curr = arr[i])
const sum = arr.reduce((acc, curr) => acc + curr, 0);   // 17

// Max (call the accumulator `max` so it's easier to read)
const max = arr.reduce((max, curr) => (curr > max ? curr : max), 0);   // 6
// (starting with 0 assumes positive numbers. Use arr[0] or -Infinity to be safe.)
```

**Real-world examples (array of user objects from an API):**
```js
const users = [
    { firstName: "akshay", lastName: "saini", age: 26 },
    { firstName: "donald", lastName: "trump", age: 75 },
    { firstName: "elon", lastName: "musk", age: 50 },
    { firstName: "deepika", lastName: "padukone", age: 26 },
];

// 1) List of full names → map
users.map(x => x.firstName + " " + x.lastName);
// ["akshay saini", "donald trump", "elon musk", "deepika padukone"]

// 2) How many users of each age → reduce (array → ONE object)
users.reduce((acc, curr) => {
    if (acc[curr.age]) acc[curr.age]++;
    else acc[curr.age] = 1;
    return acc;
}, {});
// { 26: 2, 50: 1, 75: 1 }

// 3) First names of people younger than 30 → CHAINING filter + map
users.filter(x => x.age < 30).map(x => x.firstName);   // ["akshay", "deepika"]
```

**Homework from the video (do the same with only `reduce`):**
```js
users.reduce((acc, curr) => {
    if (curr.age < 30) acc.push(curr.firstName);
    return acc;
}, []);   // ["akshay", "deepika"]
```

**How to choose:**
- Transform each item → **map**.
- Keep some items → **filter**.
- Turn the whole array into one value (number, object, array) → **reduce**.

**Interview Q&A**
- *map vs filter vs reduce?* → Above. Mention **chaining**.
- *What is the accumulator?* → The running result passed between iterations. It starts from the second argument to `reduce`.
- *Next likely question:* **polyfills of map / filter / reduce** (the video says these come up a lot for full-stack/UI roles). See `myMap` in Ep.18. `filter` and `reduce` follow the same pattern.
