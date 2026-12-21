// // // 1. Largest Number in a Nested Array (Including Negative Numbers)
// let arr = [ -10, [-20, [-3, -40], -5], [-6, [-7, -100]] ]

// function rec(arr){
//     let max  = -Infinity;
//     for(let item of arr){
//         if(Array.isArray(item)){
//             max = Math.max(max,rec(item))
//         }else{
//             max = Math.max(item,max);
//         }
//     }
//     return max;

// }

// console.log(rec(arr));


// Question 4: Find the Deepest Level of a Nested Array
// let arr = [1, [2, [3, [4, 5]], 6], [7, 8]];


// function rec(arr){
//     let c = 1;
//     for(let item of arr){
//         if(Array.isArray(item)){
//             c = Math.max(rec(item)+1,c);
//         }
//     }
//     return c;
// }
// console.log(
// rec(arr))


// // // 1. Largest Number in a Nested Array (Including Negative Numbers)
// let arr = [ -10, [-20, [-3, -40], -5], [-6, [-7, -100]] ]

// function rec(arr){
//     let max  = -Infinity;
//     for(let item of arr){
//         if(Array.isArray(item)){
//             max = Math.max(max,rec(item))
//         }else{
//             max = Math.max(item,max);
//         }
//     }
//     return max;

// }

// console.log(rec(arr));


// // // 1. Largest Number in a Nested Array (Including Negative Numbers)
// let arr = [ -10, [-20, [-3, -40], -5], [-6, [-7, -100]] ]

// function rec(arr){
//     let max  = -Infinity;
//     for(let item of arr){
//         if(Array.isArray(item)){
//             max = Math.max(max,rec(item))
//         }else{
//             max = Math.max(item,max);
//         }
//     }
//     return max;

// }

// console.log(rec(arr));


// Next challenge: Try finding the second-largest unique number in a nested array.
// let arr = [10, [20, [30, 30, 40], 5], [40, [7, 10]]];
// // let arr = [10, [20, [30, 30, 40], 5], [40, [7, 10]]];

// function rec(arr) {
//     let largest = -Infinity;
//     let secondLargest = -Infinity;

//     function traverse(arr) {
//         for (let item of arr) {
//             if (Array.isArray(item)) {
//                 traverse(item);
//             } else {
//                 if (item > largest) {
//                     secondLargest = largest;
//                     largest = item;
//                 } 
//                 else if (item < largest && item > secondLargest) {
//                     secondLargest = item;
//                 }
//             }
//         }
//     }

//     traverse(arr);
//     return secondLargest === -Infinity ? null : secondLargest;
// }

// console.log(rec(arr)); // 30




let arr = [10, [20, [30, 30, 40], 5], [40, [7, 10]]];

function rec(arr) {
    let largest = -Infinity;
    let secondLargest = -Infinity;

    for (let item of arr) {
        let result;

        if (Array.isArray(item)) {
            result = rec(item);
        } else {
            result = [item, -Infinity];
        }

        let [first, second] = result;

        // Merge the current result with our answer
        let candidates = [largest, secondLargest, first, second];

        for (let num of candidates) {
            if (num > largest) {
                secondLargest = largest;
                largest = num;
            } else if (num < largest && num > secondLargest) {
                secondLargest = num;
            }
        }
    }

    return [largest, secondLargest];
}

let result = rec(arr);

console.log(result[1]); // 30