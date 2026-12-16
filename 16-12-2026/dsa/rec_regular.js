// 5. Calculate X raised to power N
// Input: 2, 4
// Output: 16

// let base = 2;
// let exp = 4;

// let ans = 1;
// for(let i=0; i<exp; i++){
//     ans = ans * base;
// }
// console.log(ans)

// let num = 5;

// let ans = 1;
// while(num!=1){
//     ans = num * ans;
//     num--;
// }

// console.log(ans)

// function rec(i){
//     if(i==1){
//         return 1;
//     }
//     return  i * rec(i-1) ;
// }
// console.log(rec(6))

// let base = 2;
// let exp = 4;

// function rec(exp){

//     if(exp == 1){
//         return base;
//     }
//     return rec(exp-1) * base
// }

// console.log(rec(exp))

// let num = 123451;
// function rec(i){
//     // let sum = 0;
//     console.log(i,'x')
//     if(i == 0){
//         return 0;
//     }
//     return i %10 + rec(Math.floor(i/10))
// }
// console.log(rec(num));

// 6. Find the sum of an array using recursion
// Input: [2, 4, 6, 8, 10]

// Output: 30



// 8. Check whether an array is sorted using recursion

// Input: [1, 2, 3, 4, 5]
// Output: true
// let i = 0;
// let arr = [1, 2, 3, 4, 5,7];
// let isSorted = true;
// function rec(i){
//     if(arr[i] > arr[i+1]){
//         // isSorted = false;
//         return false;
//     }
//     if(i === arr.length - 1){
//         return true;
//     }
//     return rec(i+1);
// }

// console.log(rec(i))


// 7. Find the maximum element in an array using recursion

// let arr =  [10, 5, 30, 20, 15]
// // Output: 30

// let max = -Infinity;
// function rec(i){
//      // Base case
//     if (i === arr.length - 1) {
//         return arr[i];
//     }

//     // Get maximum from remaining elements
//     let max = rec(i + 1);

//     return Math.max(arr[i], max);
// }
// zzzzzz
// console.log(rec(0))


// 2. Count occurrences of a target
// let arr = [2, 5,5, 2, 8, 2, 10, 5 , 2];
// let target = 5;
// let count = 0;
// function rec(arr, i) {
//     if (i === arr.length) {
//         return 0;
//     }
//     let current = arr[i] === target ? 1 : 0;
//     return current + rec(arr, i + 1);
// }

// console.log(rec(arr,0,count))


// 7. Find the maximum element in an array using recursion

let arr =  [10, 5, 30, 20, 15]
// Output: 30
let max = -Infinity;
function rec(arr,i){
    if(arr.length -1 == i){
        return Math.max(arr[i],max);
    }
    return Math.max(rec(arr,i+1),max)
}

console.log(rec(arr,0))




// let max = -Infinity;
// function rec(i){
//      // Base case
//     if (i === arr.length - 1) {
//         return arr[i];
//     }

//     // Get maximum from remaining elements
//     let max = rec(i + 1);

//     return Math.max(arr[i], max);
// }
// zzzzzz
// console.log(rec(0))

