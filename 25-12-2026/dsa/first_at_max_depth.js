// 25-12-2026: First element of every deepest array
// Run: node 25-12-2026/dsa/first_at_max_depth.js
//
// Given a nested array, find the arrays at the maximum depth.
// Return the first element of each one, from left to right.
//
// Example:
//   [
//       10,
//       [20, 30, [40, 50]],          deepest array here: [40, 50]   at depth 3
//       [60, [70, [80, 90]]],        deepest array here: [80, 90]   at depth 4
//       [100, [110, [120, 130]]]     deepest array here: [120, 130] at depth 4
//   ]
//   The maximum depth is 4, so the answer is [80, 120].
//   40 is not included, because [40, 50] is only at depth 3.
//
// Rules:
//   - The outer array is depth 1.
//   - There are no empty arrays.
//   - The arrays contain only numbers and other arrays.
//
// What each variable means:
//   depth = how deep the current array is
//   best  = the deepest level seen so far
//   ans   = the first elements of the arrays at that level

function firstAtMaxDepth(arr) {
    let best = 0;
    let ans = [];

    function helper(arr, depth) {
        // one decision per array, so this runs once, before the loop
        if (depth > best) {
            ans = [arr[0]];
            best = depth;
        } else if (best == depth) {
            ans.push(arr[0]);
        }
        // the loop only goes into inner arrays
        for (let item of arr) {
            if (Array.isArray(item)) {
                helper(item, depth + 1);
            }
        }
    }

    helper(arr, 1);
    return ans;
}

// ─────────────────────────────────────────────────────────────
// Tests: don't edit below
// ─────────────────────────────────────────────────────────────
const tests = [
    ['main example', [10, [20, 30, [40, 50]], [60, [70, [80, 90]]], [100, [110, [120, 130]]]], [80, 120]],
    ['flat array', [5, 6, 7], [5]],
    ['two arrays, same depth', [[1, 2], [3, 4]], [1, 3]],
    ['three numbers in the deepest array', [1, [2, 3, 4]], [2]],
    ['deepest comes first, shallow after', [[[1, 2]], [3, 4]], [1]],
    ['deepest arrays share a parent', [1, [2, [3, 4], [5, 6]]], [3, 5]],
    ['first element is 0', [[0, 1], [2, 3]], [0, 2]],
    ['same first element twice', [[7, 8], [7, 9]], [7, 7]],
];

let passed = 0;
for (const [label, input, expected] of tests) {
    let got;
    try {
        got = firstAtMaxDepth(input);
    } catch (err) {
        got = `ERROR: ${err.message}`;
    }
    const ok = JSON.stringify(got) === JSON.stringify(expected);
    if (ok) passed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
    if (!ok) console.log(`      got:      ${JSON.stringify(got)}\n      expected: ${JSON.stringify(expected)}`);
}
console.log(`\n${passed} / ${tests.length} passed`);
