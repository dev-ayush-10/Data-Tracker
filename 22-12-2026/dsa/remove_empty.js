// 22-12-2026 — Recursion on nested arrays: remove empty arrays
// Run: node 22-12-2026/dsa/remove_empty.js  -> each test prints PASS / FAIL

// ─────────────────────────────────────────────────────────────
// Problem
// ─────────────────────────────────────────────────────────────
// Given a nested array of numbers, remove every empty array inside it.
// If removing them makes another array empty, remove that one too.
// Keep the rest of the nesting as it is.
//
//   [1, [], 2]          ->  [1, 2]
//   [1, [2, []]]        ->  [1, [2]]
//   [1, [[]]]           ->  [1]         ([[]] becomes [], so it goes too)
//   [[], [[], [[]]]]    ->  []          (the outermost array always stays)
//
// Rules:
// - Use recursion.
// - Don't change the input array.

// ─────────────────────────────────────────────────────────────
// Answer these BEFORE you code
// ─────────────────────────────────────────────────────────────
// 1. What does one call return?
//    ->
// 2. What is the smallest case?
//    ->
// 3. What do I do with the child's answer?
//    ->
function removeEmpty(arr) {
    let ans = [];
    for (let item of arr) {
        if (Array.isArray(item)) {
            let child = removeEmpty(item);   // clean it first
            if (child.length > 0) {          // then decide
                ans.push(child);             // no spread, so the brackets stay
            }
        } else {
            ans.push(item);
        }
    }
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

check('nothing to remove', removeEmpty([1, [2, [3]]]), [1, [2, [3]]]);
check('one empty array', removeEmpty([1, [], 2]), [1, 2]);
check('empty array one level down', removeEmpty([1, [2, []]]), [1, [2]]);
check('array that becomes empty', removeEmpty([1, [[]]]), [1]);
check('everything goes', removeEmpty([[], [[], [[]]]]), []);
check('empty input', removeEmpty([]), []);
check('zero is not empty', removeEmpty([0, [0, []]]), [0, [0]]);
check('mixed', removeEmpty([[1, [[], []]], [[[2]], []], 3]), [[1], [[[2]]], 3]);

const input = [1, [[]], [2, []]];
removeEmpty(input);
check('input not changed', input, [1, [[]], [2, []]]);
