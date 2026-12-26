// 23-12-2026 — Warm-up: count the arrays
// Run: node 23-12-2026/dsa/count_arrays.js  -> each test prints PASS / FAIL

// Problem
// Count how many arrays there are in total, including the outer one.
//
//   [1, 2]            ->  1
//   [1, [2]]          ->  2
//   [1, [2], [3]]     ->  3
//   [1, [2, [3]]]     ->  3
//
// Finish this sentence BEFORE you code:
//   "countArrays(arr) returns ______."
// check('only arrays', countArrays([[], [[]]]), 4);
// 

function countArrays(arr){

    function helper(arr){
        let c = 0;
        for(let item of arr){
            if(Array.isArray(item)){
                c+=helper(item)
            }
        }
        return c+1;
    }
    return helper(arr);
}


// Tests — don't edit below
function check(label, got, expected) {
    console.log(`${got === expected ? 'PASS' : 'FAIL'}  ${label}  -> got ${got}, expected ${expected}`);
}

check('no nesting', countArrays([1, 2]), 1);
check('one inside', countArrays([1, [2]]), 2);
check('two side by side', countArrays([1, [2], [3]]), 3);
check('one inside another', countArrays([1, [2, [3]]]), 3);
check('empty array', countArrays([]), 1);
check('only arrays', countArrays([[], [[]]]), 4);
