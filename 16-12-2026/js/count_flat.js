// // Problem: Count all numbers in a deeply nested array
// // Write a recursive function that counts the total number of numeric elements, regardless of nesting depth.
// let arr = [1, [2, [3, 4], 5], [6, [7, 8, 9]]];

// function count(arr){
//     let c = 0;
//     for(let item of arr){
//         if(Array.isArray(item)){
//             c+=count(item);
//         }else{
//             c++;
//         }
//     }
//     return c;
// }
// console.log(count(arr))


// Next challenge: Product of nested array elements
// Try this one:
// let arr = [2, [3, [4, 5], 2], [3, 2]];



// function product(arr){
//     let p = 1;
//     for(let item of arr){
//         if(Array.isArray(item)){
//             p*=product(item);
//         }else{
//             p = p * item;
//         }
//     }
//     return p;
// }
// console.log(product(arr))

// let arr = [1, [2, [3, [4]], 5], [6, 7]];

// function depth(arr) {
//     let maxDepth = 1;

//     for (let item of arr) {
//         if (Array.isArray(item)) {
//             maxDepth = Math.max(maxDepth, 1 + depth(item));
//         }
//     }

//     return maxDepth;
// }

// console.log(depth(arr)); // 4

// Next problem: Find the smallest number in a deeply nested array

// function smallest(arr) {
//   let min = Infinity;

//   for (const item of arr) {
//     if (Array.isArray(item)) {
//       min = Math.min(min, smallest(item));
//     } else {
//       min = Math.min(min, item);
//     }
//   }

//   return min;
// }

// const arr = [10, [20, [3, 40], 5], [6, [7, 1]]];
// console.log(smallest(arr)); // 1
// console.log(smallest([[1, 2], 0])); // 0
// console.log(smallest([10000000, 20000000])); // 10000000









