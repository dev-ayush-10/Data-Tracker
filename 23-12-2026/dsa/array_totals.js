// 23-12-2026 — Recursion on nested arrays: the total of every array
// Run: node array_totals.js  -> each test prints PASS / FAIL
// Builds on: array_sums.js

// ─────────────────────────────────────────────────────────────
// Problem
// ─────────────────────────────────────────────────────────────
// Given a nested array of numbers, return a list with one total per array.
// This time, an array's total counts EVERYTHING inside it,
// including the numbers in its nested arrays.
//
// Order: same as array_sums. An array's own total comes first, then the
// totals of the arrays inside it, from left to right.
//
//   [1, 2]                ->  [3]
//   [1, [2, 3], 4]        ->  [10, 5]        (1+2+3+4, then 2+3)
//   [1, [2, [3, 4]], 5]   ->  [15, 9, 7]     (everything, then 2+3+4, then 3+4)
//   [[1], [2]]            ->  [3, 1, 2]
//
// Rules:
// - Use recursion.
// - Visit each number only once.
// - Don't change the input array.

// ─────────────────────────────────────────────────────────────
// Answer these BEFORE you code
// ─────────────────────────────────────────────────────────────
// 1. What does the parent need to know from the child?
//    ->
// 2. So what should one call return?
//    ->
// 3. How do I keep the parent's total first in the list?
//    -> [1,2]
// check('siblings with children', arrayTotals([1, [2, [3]], [4, [5]]]), [15, 5, 3, 9, 5]);

function arrayTotals(arr) {
    let ans = [];
    function rec(arr){
        let sum = 0;
        let pos = ans.length;
        ans[pos] = 0;
        for(let item of arr){
            if(Array.isArray(item)){
                let res = rec(item);
                sum+=res
            }else{
                sum+=item;
            }
        }
        ans[pos] = sum;
        return sum;
    }
    rec(arr)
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

check('no nesting', arrayTotals([1, 2]), [3]);
check('number after a nested array', arrayTotals([1, [2, 3], 4]), [10, 5]);
check('three levels', arrayTotals([1, [2, [3, 4]], 5]), [15, 9, 7]);
check('no direct numbers', arrayTotals([[1], [2]]), [3, 1, 2]);
check('empty input', arrayTotals([]), [0]);
check('empty array inside', arrayTotals([1, []]), [1, 0]);
check('negative numbers', arrayTotals([-1, [5, -5], 3]), [2, 0]);
check('siblings with children', arrayTotals([1, [2, [3]], [4, [5]]]), [15, 5, 3, 9, 5]);
check('one number, four levels deep', arrayTotals([[[[7]]]]), [7, 7, 7, 7]);

const input = [1, [2, [3, 4]], 5];
arrayTotals(input);
check('input not changed', input, [1, [2, [3, 4]], 5]);




