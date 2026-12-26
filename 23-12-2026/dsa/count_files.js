// 23-12-2026 — Recursion on a tree: count the files
// Run: node 23-12-2026/dsa/count_files.js  -> each test prints PASS / FAIL

// Problem
// Same shapes as folder_size.js:
//   file:    { name: 'a.txt', size: 10 }
//   folder:  { name: 'docs', children: [ ...files and folders ] }
//
// Return how many FILES there are, at any depth. Folders don't count.
// The input can be a folder or a single file.
//
//   one file                       ->  1
//   an empty folder                ->  0
//   a folder with 2 files          ->  2
//   a folder with 1 file and a
//   subfolder that has 2 files     ->  3
//
// Rule for this one: no helper function.
//
// Fill these in BEFORE you code:
//   "countFiles(node) returns ______."
//   One shared total, or one per call?  ______

// check('one level', totalSize({ name: 'docs', children: [{ name: 'a', size: 3 }, { name: 'b', size: 4 }] }), 7);
//  {"name":"root","children":[{"name":"blank","size":0}]}
//  {"name":"a","children":[{"name":"b","children":[{"name":"c","children":[{"name":"d","children":[{"name":"x","size":1}]}]}]}]}

function countFiles(node) {
    let count = 0;
    if(!node.children){
        if(node.size == 0 || node.size)
        return 1;
    }
    if(node.children && node.children.length > 0){
        for(let item of node.children){
            count+=countFiles(item);
        }
    }
    return count;
}

// Tests — don't edit below
function check(label, got, expected) {
    console.log(`${got === expected ? 'PASS' : 'FAIL'}  ${label}  -> got ${got}, expected ${expected}`);
}

const file = (name, size = 1) => ({ name, size });
const folder = (name, ...children) => ({ name, children });

check('single file', countFiles(file('a')), 1);
check('empty folder', countFiles(folder('empty')), 0);
check('two files', countFiles(folder('docs', file('a'), file('b'))), 2);
check('file and subfolder', countFiles(folder('root', file('a'), folder('sub', file('b'), file('c')))), 3);
check('file of size 0 still counts', countFiles(folder('root', file('blank', 0))), 1);
check('only empty folders', countFiles(folder('a', folder('b'), folder('c', folder('d')))), 0);
check('file after a folder', countFiles(folder('root', folder('sub', file('a')), file('b'))), 2);
check('one file, 4 folders deep', countFiles(folder('a', folder('b', folder('c', folder('d', file('x')))))), 1);
