// 21-12-2026 — Recursion on nested arrays: 1 more practice question
// Builds on: depthSum / maxDepth / kthLargestUnique (dsa.js).
// New skill: a recursive call that RETURNS something useful up the chain
// (the path), and stopping early once you've found the answer.
// Run: node 21-12-2026/dsa/rec_path.js  -> each test prints PASS / FAIL


// ─────────────────────────────────────────────────────────────
// Q. Index path to a value in a nested array
// ─────────────────────────────────────────────────────────────
// Return the list of indexes you'd follow to reach the FIRST occurrence
// of `target` (left to right). If it isn't there, return null.
//
// Input:  arr = [1, [2, [3, 4]], 5], target = 4
// Walk:   arr[1] -> [2, [3, 4]]
//         arr[1][1] -> [3, 4]
//         arr[1][1][1] -> 4
// Output: [1, 1, 1]
//
// Input:  arr = [1, [2, [3, 4]], 5], target = 5   -> [2]
// Input:  arr = [1, [2, [3, 4]], 5], target = 9   -> null
// Input:  arr = [[7], [[7]]],        target = 7   -> [0, 0]   (first one wins)
//
// Rules:
// - Use recursion (no arr.flat(), no JSON.stringify tricks).
// - Stop searching as soon as you find it. Don't keep walking the rest.
// - Don't mutate the input array.
//
// Hint: ask the recursive call "is target inside this sub-array, and if so,
//       what's the path FROM HERE?" If it returns a path p, your answer is
//       [i, ...p]. If it returns null, move on to the next index.

function findPath(arr, target) {
    let path = []
    for(let i=0; i<arr.length ; i++){
        if(Array.isArray(arr[i])){
            findPath(arr[i]);
        }else{
            if(arr[i] === target){
                console.log(i)
            }
        }
    }
}


// ─────────────────────────────────────────────────────────────
// Part B (harder): ALL paths
// ─────────────────────────────────────────────────────────────
// Return every path to `target`, in left-to-right order. Empty array if none.
//
// Input:  [[7], 1, [[7], 7]], target = 7
// Output: [[0, 0], [2, 0, 0], [2, 1]]
//
// Hint: this time you can't stop early. Two common ways to do it:
//   1) Each call returns its own list of paths, and the parent adds i
//      in front of each one.
//   2) Pass the current path down as a parameter (path = []) and push a
//      COPY into a shared result array when you find a match.
//      (Why a copy? Try it without one and see what happens.)

function findAllPaths(arr, target) {

}


// ─────────────────────────────────────────────────────────────
// Tests — don't edit below
// ─────────────────────────────────────────────────────────────
function check(label, got, expected) {
    const ok = JSON.stringify(got) === JSON.stringify(expected);
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}  -> got ${JSON.stringify(got)}, expected ${JSON.stringify(expected)}`);
}

const a = [1, [2, [3, 4]], 5];
check('Q deep', findPath(a, 4), [1, 1, 1]);
check('Q top level', findPath(a, 5), [2]);
check('Q first index', findPath(a, 1), [0]);
check('Q not found', findPath(a, 9), null);
check('Q first occurrence wins', findPath([[7], [[7]]], 7), [0, 0]);
check('Q empty arrays', findPath([[], [[]], [[], [0]]], 0), [2, 1, 0]);
check('Q negatives', findPath([-1, [-2, [-3]]], -3), [1, 1, 0]);

check('B many', findAllPaths([[7], 1, [[7], 7]], 7), [[0, 0], [2, 0, 0], [2, 1]]);
check('B none', findAllPaths(a, 9), []);
check('B one', findAllPaths(a, 4), [[1, 1, 1]]);
check('B top level dupes', findAllPaths([3, 3, [3]], 3), [[0], [1], [2, 0]]);
