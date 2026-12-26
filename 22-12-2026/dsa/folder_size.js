// 22-12-2026 — Recursion on a tree: total size of a folder
// Run: node 22-12-2026/dsa/folder_size.js  -> each test prints PASS / FAIL

// ─────────────────────────────────────────────────────────────
// Problem
// ─────────────────────────────────────────────────────────────
// A file looks like this:    { name: 'a.txt', size: 10 }
// A folder looks like this:  { name: 'docs', children: [ ...files and folders ] }
//
// Return the total size of everything inside, at any depth.
// The input can be a folder OR a single file.
//
//   project
//   ├── readme.md    5
//   ├── src
//   │   ├── app.js   20
//   │   └── utils
//   │       └── math.js   10
//   └── empty        (a folder with nothing in it)
//
//   Output: 35
//
// Rules:
// - Use recursion.
// - Don't change the input.

// ─────────────────────────────────────────────────────────────
// Answer these BEFORE you code
// ─────────────────────────────────────────────────────────────
// 1. What does one call return?
//    ->
// 2. What is the smallest case, and what does it return?
//    ->
// 3. What do I do with the child's answer?
//    ->

// { name: 'readme.md', size: 5, children: [] }


// ─────────────────────────────────────────────────────────────
// Tests — don't edit below
// ─────────────────────────────────────────────────────────────

// { name: 'docs', children: [{ name: 'a', size: 3 }, { name: 'b', size: 4 }] })

// {
//             name: 'src',
//             children: [
//                 { name: 'app.js', size: 20 },
//                 { name: 'utils', children: [{ name: 'math.js', size: 10 }] },
//             ],
//         }

// check('one level', totalSize({ name: 'docs', children: [{ name: 'a', size: 3 }, { name: 'b', size: 4 }] }), 7);
// 

function totalSize(data) {
    function helper(data) {
        let size = 0;              // 1. moved inside, so each call gets its own
        if (data?.children?.length === 0 || !data.children) {
            if (data.size) {
                return data.size;
            } else {
                return 0;
            }
        }
        for (let item of data.children) {
            size += helper(item);
        }
        return size;
    }
    return helper(data);           // 2. use what helper gives back
}


function check(label, got, expected) {
    console.log(`${got === expected ? 'PASS' : 'FAIL'}  ${label}  -> got ${got}, expected ${expected}`);
}

const project = {
    name: 'project',
    children: [
        { name: 'readme.md', size: 5 },
        {
            name: 'src',
            children: [
                { name: 'app.js', size: 20 },
                { name: 'utils', children: [{ name: 'math.js', size: 10 }] },
            ],
        },
        { name: 'empty', children: [] },
    ],
}

check('single file', totalSize({ name: 'a.txt', size: 10 }), 10);
check('empty folder', totalSize({ name: 'empty', children: [] }), 0);
check('file of size 0', totalSize({ name: 'blank.txt', size: 0 }), 0);
check('one level', totalSize({ name: 'docs', children: [{ name: 'a', size: 3 }, { name: 'b', size: 4 }] }), 7);
check('src folder only', totalSize(project.children[1]), 30);
check('whole project', totalSize(project), 35);


// More tests
check('only empty folders', totalSize({
    name: 'root',
    children: [{ name: 'a', children: [] }, { name: 'b', children: [{ name: 'c', children: [] }] }],
}), 0);

check('one file, 4 folders deep', totalSize({
    name: '1',
    children: [{ name: '2', children: [{ name: '3', children: [{ name: '4', children: [{ name: 'x', size: 42 }] }] }] }],
}), 42);

check('file after a folder still counts', totalSize({
    name: 'root',
    children: [{ name: 'sub', children: [{ name: 'a', size: 1 }] }, { name: 'b', size: 2 }],
}), 3);

check('same file name in two folders', totalSize({
    name: 'root',
    children: [
        { name: 'x', children: [{ name: 'index.js', size: 7 }] },
        { name: 'y', children: [{ name: 'index.js', size: 7 }] },
    ],
}), 14);

// a chain of 1000 folders with a size-1 file in each
let chain = { name: 'end', children: [] };
for (let i = 0; i < 1000; i++) {
    chain = { name: `f${i}`, children: [{ name: 'file', size: 1 }, chain] };
}
check('1000 folders deep', totalSize(chain), 1000);

const before = JSON.stringify(project);
totalSize(project);
check('second call gives the same answer', totalSize(project), 35);
check('input not changed', JSON.stringify(project) === before, true);
