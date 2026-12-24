# JavaScript: 15 MCQs (24-12-2026)

- One correct answer per question. Pick the **best** option.
- Write your letter after `Answer:` and **one line** after `Why:`, even when you're sure.
- If you're guessing, write `guess`. If you have no idea, write `idk`.
- Target: **10 minutes**. No searching, no running the code.
- Code runs as a normal Node file, without `"use strict"`.

**Attempted:** Q1 only (correct). The rest are filled in for reading.

---

## Part 1: Scope and closures

### Q1. What does this print?

```js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
```

- A) 0 1 2
- B) 2 2 2
- C) 3 3 3
- D) undefined, three times

Answer: C
Why:

**Correct answer:** C) 3 3 3  
**Explanation:** `var` makes one `i` shared by all three callbacks, and it is already 3 when they run. `let` would print 0 1 2.

### Q2. What happens here?

```js
console.log(a);
var a = 1;
console.log(b);
let b = 2;
```

- A) Prints `undefined` twice
- B) Prints `undefined`, then throws a ReferenceError
- C) Throws a ReferenceError on the first line
- D) Prints 1, then 2

Answer:  
Why:

**Correct answer:** B) Prints `undefined`, then throws a ReferenceError  
**Explanation:** `var` is hoisted and starts as `undefined`. `let` is hoisted too, but can't be used before its line (the temporal dead zone).

### Q3. What does this print?

```js
function counter() {
  let n = 0;
  return () => ++n;
}
const a = counter();
const b = counter();
a();
a();
console.log(b());
```

- A) 3
- B) 1
- C) 0
- D) 2

Answer:
Why:

**Correct answer:** B) 1  
**Explanation:** Each `counter()` call creates its own `n`, so `b` starts from 0 and isn't affected by `a`.

---

## Part 2: this, call and bind

### Q4. What does this print?

```js
const user = {
  name: "Asha",
  getName() { return this.name; },
};
const f = user.getName;
console.log(f());
```

- A) Asha
- B) null
- C) An empty object
- D) undefined

Answer:
Why:

**Correct answer:** D) undefined  
**Explanation:** `f()` is called without an object before the dot, so `this` is no longer `user`. Fix it with `user.getName.bind(user)`.

### Q5. What does this print?

```js
const user = {
  name: "Asha",
  getName: () => this.name,
};
console.log(user.getName());
```

- A) undefined, because an arrow function has no `this` of its own
- B) Asha, because it is called on `user`
- C) Asha, because arrow functions always use the object they are written in
- D) A TypeError, because arrow functions can't be methods

Answer:
Why:

**Correct answer:** A) undefined, because an arrow function has no `this` of its own  
**Explanation:** An arrow function takes `this` from the code around it, not from the object it is called on.

### Q6. What is the difference between `call` and `bind`?

- A) `call` takes an array of arguments, `bind` takes them one by one
- B) `call` runs the function now, `bind` returns a new function to run later
- C) `call` changes `this` permanently, `bind` only once
- D) There is no difference

Answer:
Why:

**Correct answer:** B) `call` runs the function now, `bind` returns a new function to run later  
**Explanation:** `call` runs the function now, and `bind` returns a new one for later. `apply` is `call` with the arguments in an array.

---

## Part 3: Values and references

### Q7. What does this print?

```js
const a = { name: "Asha", address: { city: "Delhi" } };
const b = { ...a };
b.name = "Ravi";
b.address.city = "Pune";
console.log(a.name, a.address.city);
```

- A) Asha Delhi
- B) Ravi Pune
- C) Asha Pune
- D) Ravi Delhi

Answer:
Why:

**Correct answer:** C) Asha Pune  
**Explanation:** Spread copies only the top level, so `address` is still shared. Use `structuredClone(a)` for a full copy.

### Q8. What happens here?

```js
const list = [1, 2];
list.push(3);
console.log(list.length);
```

- A) Prints 3
- B) Prints 2
- C) Throws a TypeError, because `list` is `const`
- D) Throws a SyntaxError

Answer:
Why:

**Correct answer:** A) Prints 3  
**Explanation:** `const` stops you reassigning the variable, not changing what is inside the array.

### Q9. What does this print?

```js
const size = 0;
console.log(size || 10, size ?? 10);
```

- A) 10 10
- B) 0 0
- C) 0 10
- D) 10 0

Answer:
Why:

**Correct answer:** D) 10 0  
**Explanation:** `||` replaces any falsy value, including 0. `??` replaces only `null` and `undefined`.

### Q10. What does this print?

```js
console.log(typeof null, typeof [], typeof undefined);
```

- A) null array undefined
- B) object object undefined
- C) null object undefined
- D) object array undefined

Answer:
Why:

**Correct answer:** B) object object undefined  
**Explanation:** `typeof null` is an old JavaScript bug, and arrays are objects. Use `Array.isArray()` to check for an array.

---

## Part 4: Arrays

### Q11. What does this print?

```js
console.log([10, 9, 1].sort());
```

- A) [1, 9, 10]
- B) [10, 9, 1]
- C) [1, 10, 9]
- D) [9, 10, 1]

Answer:
Why:

**Correct answer:** C) [1, 10, 9]  
**Explanation:** `sort()` compares values as text by default, and "10" comes before "9". Use `sort((a, b) => a - b)`.

### Q12. What does this print?

```js
console.log(["1", "2", "3"].map(parseInt));
```

- A) [1, NaN, NaN]
- B) [1, 2, 3]
- C) [NaN, NaN, NaN]
- D) ["1", "2", "3"]

Answer:
Why:

**Correct answer:** A) [1, NaN, NaN]  
**Explanation:** `map` also passes the index, which `parseInt` uses as the number base: base 0 (treated as 10), 1 and 2. Use `map(Number)`.

### Q13. Which of these changes the original array?

- A) `slice`
- B) `map`
- C) `filter`
- D) `splice`

Answer:
Why:

**Correct answer:** D) `splice`  
**Explanation:** `splice` changes the original array. `slice`, `map` and `filter` return a new one.

---

## Part 5: Concepts

### Q14. You call `dog.bark()`, but `dog` has no `bark` of its own. What does JavaScript do?

- A) Throws an error straight away
- B) Looks for a global function called `bark`
- C) Looks up the prototype chain until it finds `bark` or runs out
- D) Copies `bark` from the class into `dog`, then runs it

Answer:
Why:

**Correct answer:** C) Looks up the prototype chain until it finds `bark` or runs out  
**Explanation:** It checks the object, then its prototype, and so on up to `null`. If nothing is found, calling it throws a TypeError.

### Q15. A search box should call the API only after the user stops typing for 300 ms. What do you use?

- A) Debounce
- B) Throttle
- C) Memoization
- D) Currying

Answer:
Why:

**Correct answer:** A) Debounce  
**Explanation:** Debounce waits until the calls stop. Throttle runs at most once in each time period, which suits scrolling.
