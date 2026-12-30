// 30-12-2026 — Recursion: index path to the first match in a nested array
// Run: node 30-12-2026/dsa/find_paths.js
//
// Idea: if the child returns a path, put my own index in front and return it.
// Return null only after the whole loop has finished.

console.log(findPaths([1, [2, 3], 4], 2));        // [1, 0]
console.log(findPaths([1, [2, 4], 4], 3));        // null
console.log(findPaths([1, [2, [5, 7]], 4], 7));   // [1, 1, 1]

function findPaths(arr, target) {
    for (let i = 0; i < arr.length; i++) {
        if (Array.isArray(arr[i])) {
            const path = findPaths(arr[i], target);
            if (path != null) {
                return [i, ...path];
            }
        } else {
            if (arr[i] == target) {
                return [i];
            }
        }
    }
    return null;
}
