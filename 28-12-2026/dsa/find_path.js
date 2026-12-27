// 28-12-2026 — Recursion: the indexes you follow to reach the target
// Run: node 28-12-2026/dsa/find_path.js
// One attempt, then asked for the solution. To redo from a blank file.
//
// What went wrong in my attempt:
// - used `item`, which didn't exist (it's arr[i])
// - lost my own index and kept only the child's path
// - ignored what the first helper call returned

function findPath(arr, target) {
    for (let i = 0; i < arr.length; i++) {
        if (Array.isArray(arr[i])) {
            const childPath = findPath(arr[i], target);
            if (childPath) return [i, ...childPath];   // my index, then the child's path
        } else if (arr[i] === target) {
            return [i];                                // found it here
        }
    }
    return null;                                       // checked everything, not here
}

function check(label, got, expected) {
    const ok = JSON.stringify(got) === JSON.stringify(expected);
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}  -> got ${JSON.stringify(got)}, expected ${JSON.stringify(expected)}`);
}

check('flat', findPath([5, 8], 8), [1]);
check('first item', findPath([1], 1), [0]);
check('deep', findPath([1, [2, [3]], 4], 3), [1, 1, 0]);
check('miss, then found', findPath([[1], [3]], 3), [1, 0]);
check('not found', findPath([1, [2]], 9), null);
check('empty', findPath([], 1), null);
