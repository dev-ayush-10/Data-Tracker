// 22-12-2026 — Recursion on nested arrays: flatten, but only k levels
// Run: node 22-12-2026/dsa/flatten_depth.js  -> each test prints PASS / FAIL

// ─────────────────────────────────────────────────────────────
// Problem
// ─────────────────────────────────────────────────────────────
// Given a nested array and a number k, remove k levels of nesting.
// Anything nested deeper than that stays as it is.
//
// arr = [1, [2, [3, [4]]]]
//
//   k = 0  ->  [1, [2, [3, [4]]]]    (nothing changes)
//   k = 1  ->  [1, 2, [3, [4]]]
//   k = 2  ->  [1, 2, 3, [4]]
//   k = 3  ->  [1, 2, 3, 4]
//
// Rules:
// - Use recursion. No arr.flat().
// - Don't change the input array.

// ─────────────────────────────────────────────────────────────
// Answer these BEFORE you code
// ─────────────────────────────────────────────────────────────
// 1. What does one call return?
//    ->
// 2. When do I stop opening arrays?
//    ->
// 3. What do I do with the child's answer?
//    ->

function flattenDepth(arr, k) {
   function rec(arr,d){
    let ans = []
        for(let item of arr){
            if(Array.isArray(item)){
                rec(arr,d+1)
            }else{
                if(d>k){
                    return 
                }
                if(d <= k){
                    ans.push()
                }
            }
        }       

   }
   rec(arr,1)
}



function flattenDepth(arr, k) {
    function rec(arr, d) {
        let ans = [];
        for (let item of arr) {
            if (Array.isArray(item) && d <= k) {
                ans.push(...rec(item, d + 1));   // open it
            } else {
                ans.push(item);                  // number, or an array we leave closed
            }
        }
        return ans;
    }
    return rec(arr, 1);
}


// ─────────────────────────────────────────────────────────────
// Tests — don't edit below
// ─────────────────────────────────────────────────────────────
function check(label, got, expected) {
    const g = JSON.stringify(got);
    const e = JSON.stringify(expected);
    console.log(`${g === e ? 'PASS' : 'FAIL'}  ${label}  -> got ${g}, expected ${e}`);
}

const a = [1, [2, [3, [4]]]];
check('k = 0', flattenDepth(a, 0), [1, [2, [3, [4]]]]);
check('k = 1', flattenDepth(a, 1), [1, 2, [3, [4]]]);
check('k = 2', flattenDepth(a, 2), [1, 2, 3, [4]]);
check('k = 3', flattenDepth(a, 3), [1, 2, 3, 4]);
check('k bigger than the depth', flattenDepth(a, 10), [1, 2, 3, 4]);
check('two arrays side by side', flattenDepth([[1, [2]], [3, [4]]], 1), [1, [2], 3, [4]]);
check('empty arrays inside', flattenDepth([[], [1, []]], 1), [1, []]);
check('input not changed', a, [1, [2, [3, [4]]]]);
