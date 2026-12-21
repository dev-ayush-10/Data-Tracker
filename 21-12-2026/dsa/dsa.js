// 21-12-2026 — Recursion on nested arrays: 2 practice questions
// Builds on: second largest / second smallest unique in a nested array (19-12),
// depth of nesting + nested sum (16-12, 18-12).
// Run: node 21-12-2026/dsa/dsa.js  -> each test prints PASS / FAIL


// ─────────────────────────────────────────────────────────────
// Q1. K-th largest UNIQUE number in a nested array
// ─────────────────────────────────────────────────────────────
// You solved 2nd largest and 3rd largest. Now generalise it to any k.
// Duplicates count once. If there are fewer than k unique numbers, return null.
//
// Input:  arr = [10, [20, [30, 30, 40], 5], [40, [7, 10]]], k = 3
// Unique values, largest first: 40, 30, 20, 10, 7, 5
// Output: 20
//
// Rules:
// - Use recursion to go through the nesting (no arr.flat()).
// - Try not to sort the whole array. Keep only the top k unique values
//   while you walk the array.
// - Handle negative numbers too.
//
// Hint: keep an array `top` of at most k values in descending order.
//       For each number, skip it if it's already in `top`. Otherwise
//       insert it in the right place and drop the last one if top.length > k.
// const arr = [10, [20, [30, 30, 40,[9]], 5], [40, [7, 10]]];
function kthLargestUnique(arr, k) {
    
}

// ─────────────────────────────────────────────────────────────
// Q2. Depth-weighted sum of a nested array
// ─────────────────────────────────────────────────────────────
// Multiply every number by the depth it sits at, then add them all up.
// The outer array is depth 1.
//
// Input:  [1, [4, [6]]]
// Work:   1*1 + 4*2 + 6*3
// Output: 27
//
// Input:  [[1, 1], 2, [1, 1]]
// Work:   (1+1)*2 + 2*1 + (1+1)*2
// Output: 10
//
// Part B (harder): reverse the weights. The deepest level gets weight 1
// and the outer level gets weight = maxDepth.
//   [1, [4, [6]]]       -> maxDepth 3 -> 1*3 + 4*2 + 6*1 = 17
//   [[1, 1], 2, [1, 1]] -> maxDepth 2 -> 1*1*4 + 2*2     = 8
// Hint: you already wrote a function for the depth of nesting (18-12, 19-12).
//       Can you get Part B in ONE pass instead? (Think: weight = maxDepth - depth + 1.)

function depthSum(arr, depth = 1) {
    let sum = 0;
    for(let item of arr){
        if(Array.isArray(item)){
            sum+=depthSum(item,depth+1);
        }else{
            sum+=depth*item;
        }
    }
    return sum;

}

// maxD is worked out ONCE (on the outer array) and then passed down unchanged.
// d changes per level, so it's passed down as d + 1.
function inverseDepthSum(arr, d = 1, maxD = maxDepth(arr)) {
    let sum = 0;
    for(let item of arr){
        if(Array.isArray(item)){
            sum+=inverseDepthSum(item, d+1, maxD)
        }else{
            let weight = maxD- d + 1
            sum+=item*weight;
        }
    }
    return sum;
}

function maxDepth(arr){
    let depth = 1;
    for(let item of arr){
        if(Array.isArray(item)){
            depth = Math.max(maxDepth(item)+1,depth)
        }
    }
    return depth;
}





// ─────────────────────────────────────────────────────────────
// Tests — don't edit below
// ─────────────────────────────────────────────────────────────
function check(label, got, expected) {
    const ok = got === expected;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}  -> got ${got}, expected ${expected}`);
}

const a = [10, [20, [30, 30, 40], 5], [40, [7, 10]]];
check('Q1 k=1', kthLargestUnique(a, 1), 40);
check('Q1 k=3', kthLargestUnique(a, 3), 20);
check('Q1 k=6', kthLargestUnique(a, 6), 5);
check('Q1 k=7', kthLargestUnique(a, 7), null);
check('Q1 negatives', kthLargestUnique([-10, [-20, [-3, -40], -5], [-6, [-7, -1]]], 2), -3);

check('Q2 depthSum [1,[4,[6]]]', depthSum([1, [4, [6]]]), 27);
check('Q2 depthSum [[1,1],2,[1,1]]', depthSum([[1, 1], 2, [1, 1]]), 10);
check('Q2 depthSum []', depthSum([]), 0);
check('Q2B inverse [1,[4,[6]]]', inverseDepthSum([1, [4, [6]]]), 17);
check('Q2B inverse [[1,1],2,[1,1]]', inverseDepthSum([[1, 1], 2, [1, 1]]), 8);
check('Q2B inverse uneven [[1],[[2]]]', inverseDepthSum([[1], [[2]]]), 4);
