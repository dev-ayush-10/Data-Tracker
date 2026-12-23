// 22-12-2026 — Recursion on nested arrays: remove a value, keep the shape
// Run: node 22-12-2026/dsa/remove_target.js  -> each test prints PASS / FAIL

// ─────────────────────────────────────────────────────────────
// Problem
// ─────────────────────────────────────────────────────────────
// Given a nested array and a target number, return a NEW nested array with
// every copy of target removed. Everything else keeps its order and nesting.
//
// Example 1:
//   arr = [1, [2, 3], 2, [4, [2, 5]]], target = 2
//   Output: [1, [3], [4, [5]]]
//
// Example 2 (an array that becomes empty stays as []):
//   arr = [7, [7, 7], 1], target = 7
//   Output: [[], 1]
//
// Rules:
// - Use recursion. No arr.flat() and no JSON.stringify tricks.
// - Don't change the input array.

// ─────────────────────────────────────────────────────────────
// Answer these BEFORE you code
// ─────────────────────────────────────────────────────────────
// 1. What does one call return?
//    ->
// 2. What is the smallest case, and what does it return?
//    ->
// 3. What do I do with the child's answer?
//    ->
// 1,2,3,2,3 remove = 2


function removeTarget(arr,target){
    let ans = []
    for(let item of arr){
        if(Array.isArray(item)){
            ans.push(removeTarget(item,target));
        }else{
            if(item !==target){
                ans.push(item);
            }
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

check('flat array', removeTarget([1, 2, 3, 2], 2), [1, 3]);
check('nested', removeTarget([1, [2, 3], 2, [4, [2, 5]]], 2), [1, [3], [4, [5]]]);
check('becomes empty', removeTarget([7, [7, 7], 1], 7), [[], 1]);
check('target not there', removeTarget([1, [2, [3]]], 9), [1, [2, [3]]]);
check('target is 0', removeTarget([0, [1, 0], [[0]]], 0), [[1], [[]]]);
check('empty input', removeTarget([], 5), []);

const original = [1, [2, 3]];
const result = removeTarget(original, 2);
check('returns the right answer', result, [1, [3]]);
check('input not changed', original, [1, [2, 3]]);
