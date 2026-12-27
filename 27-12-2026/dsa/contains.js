// 27-12-2026 — Recursion: is the target anywhere in a nested array?
// Run: node 27-12-2026/dsa/contains.js

// Version 1 (mine): shared variable + helper. Correct, but it never stops early.
function containsShared(arr, target) {
    let exists = false;
    function helper(arr) {
        for (let item of arr) {
            if (Array.isArray(item)) {
                helper(item);
            } else if (item === target) {
                exists = true;
            }
        }
    }
    helper(arr);
    return exists;
}

// Version 2 (after 4 tries, then asked for the solution): return values, stops early.
// My bug: `exists = contains(item, target)` let a later child overwrite an earlier true.
function contains(arr, target) {
    for (const item of arr) {
        if (Array.isArray(item)) {
            if (contains(item, target)) return true;   // child found it: pass it up
        } else if (item === target) {
            return true;
        }
    }
    return false;                                      // checked everything
}

// Version 3 (mine, rewritten the next morning): uses the child's return value.
// `exists` is only ever set to true, so a later child can't undo it.
function rec(arr, target) {
    let exists = false;
    for (let item of arr) {
        if (Array.isArray(item)) {
            if (rec(item, target)) { exists = true }
        } else {
            if (item == target) { return true }
        }
    }
    return exists;
}

function check(label, got, expected) {
    console.log(`${got === expected ? 'PASS' : 'FAIL'}  ${label}  -> got ${got}, expected ${expected}`);
}

for (const fn of [containsShared, contains, rec]) {
    check(`${fn.name}: deep`, fn([1, [2, [3]], 4], 3), true);
    check(`${fn.name}: missing`, fn([1, [2, [3]], 4], 9), false);
    check(`${fn.name}: found, then a miss`, fn([[3], [1]], 3), true);
    check(`${fn.name}: miss, then found`, fn([[1], [3]], 3), true);
    check(`${fn.name}: empty`, fn([], 1), false);
}
