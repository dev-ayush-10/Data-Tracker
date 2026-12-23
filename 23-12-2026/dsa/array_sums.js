// 23-12-2026 — Recursion on nested arrays: the sum of every array
// Run: node 23-12-2026/dsa/array_sums.js  -> each test prints PASS / FAIL

// ─────────────────────────────────────────────────────────────
// Problem
// ─────────────────────────────────────────────────────────────
// Given a nested array of numbers, return a list with one sum per array.
// An array's sum counts only the numbers directly inside it,
// not the numbers inside its nested arrays.
//
// Order: an array's own sum comes first, then the sums of the arrays
// inside it, from left to right.
//
//   [1, 2]                ->  [3]
//   [1, [2, 3], 4]        ->  [5, 5]         (1+4, then 2+3)
//   [1, [2, [3, 4]], 5]   ->  [6, 2, 7]      (1+5, then 2, then 3+4)
//   [[1], [2]]            ->  [0, 1, 2]      (no direct numbers, so 0)
//
// Rules:
// - Use recursion.
// - Don't change the input array.

// ─────────────────────────────────────────────────────────────
// Answer these BEFORE you code
// ─────────────────────────────────────────────────────────────
// 1. What does one call return?
//    ->
// 2. What do I do with a number?
//    ->
// 3. What do I do with the child's answer?
//    ->

// array sums:
// check('siblings with children', arraySums([1, [2, [3]], [4, [5]]]), [1, 2, 3, 4, 5]);
// check('three levels', arraySums([1, [2, [3, 4]], 5]), [6, 2, 7]);

function arraySums(arr) {
    let ans = [];

    function helper(arr) {
        let slot = ans.length;   // 1. remember my place
        ans.push(0);             // 2. hold it

        let s = 0;
        for (let item of arr) {
            if (Array.isArray(item)) {
                helper(item);
            } else {
                s += item;
            }
        }
        ans[slot] = s;           // 3. fill it in
    }
    helper(arr);
    return ans;
}

// ─────────────────────────────────────────────────────────────
// Tests — don't edit below
// ─────────────────────────────────────────────────────────────
function check(label, got, expected) {
    const g = JSON.stringify(got);
    const e = JSON.stringify(expected);
    console.log(`${g === e ? 'PASS' : 'FAIL'}  ${label}  -> got ${g}, expected ${e}`);
}

check('no nesting', arraySums([1, 2]), [3]);
check('number after a nested array', arraySums([1, [2, 3], 4]), [5, 5]);
check('three levels', arraySums([1, [2, [3, 4]], 5]), [6, 2, 7]);
check('no direct numbers', arraySums([[1], [2]]), [0, 1, 2]);
check('empty input', arraySums([]), [0]);
check('empty array inside', arraySums([1, []]), [1, 0]);
check('negative numbers', arraySums([-1, [5, -5], 3]), [2, 0]);
check('siblings with children', arraySums([1, [2, [3]], [4, [5]]]), [1, 2, 3, 4, 5]);
check('second call, same answer', arraySums([1, 2]), [3]);

const input = [1, [2, [3, 4]], 5];
arraySums(input);
check('input not changed', input, [1, [2, [3, 4]], 5]);
