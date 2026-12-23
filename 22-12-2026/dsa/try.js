// // Problem: Nested Array Depth Sum
// const arr = [2, [3, 4], [5, [6, 7]]];
// // [2(1)+ (3+4)(4)+5(4)+(6+7)(9)]
// // Given a nested array, calculate the sum of each number multiplied by its nesting depth squared.
// function rec(arr,d){
//     let sum = 0;
//     for(let item of arr){
//         if(Array.isArray(item)){
//             sum+=rec(item,d+1)
//         }else{
//             let weight = item * d * d;
//             sum+=weight;
//         }
//     }
//     return sum;
// }

// console.log(rec(arr,1));



// function calculateWeight(arr) {
//     function rec(arr,d){
//         let sum = 0;
//         for(let item of arr){
//             if(Array.isArray(item)){
//                 sum+=rec(item,d+1)
//             }else{
//                 let weight = item * d * d;
//                 sum+=weight;
//             }
//         }
//         return sum;
// }


//     return rec(arr,1)
// }

// const arr = [2, [3, 4], [5, [6, 7]]];

// console.log(calculateWeight(arr)); // 167




// 3. Nested Array — Calculate the Product of Numbers at Each Level
// Return an array containing the product of all numbers at each depth.


// const arr = [
//     2,
//     [3, 4],
//     [5, [6, 7]]
// ];

// Expected output: [2, 12, 42]



// 1. Nested Array — Count Numbers at Odd Depth
// const arr = [10, [20, 30], [40, [50, 60]], 70];

// // Expected output: 3


// function rec(arr,d){
//     let c=0;
//     for(let item of arr){
//         if(Array.isArray(item)){
//             c+=rec(item,d+1)
//         }else{
//             console.log(d,'depth')
//             if(d%2 == 1){
//                 c++;
//             }
//         }
//     }
//     return c;
// }

// console.log(rec(arr,1));


// 2. Nested Array — Find the Maximum at Each Depth
// Return an array containing the maximum number found at each depth.

// const arr = [
//     10,
//     [20, 5],
//     [30, [40, 50]],
//     [60]
// ];

// function rec(arr, d, maxValues) {

//     for(let item of arr){
//         if(Array.isArray(item)){
//             rec(item,d+1,maxValues)
//         }else{

//             if(maxValues[d-1] == undefined){
//                 maxValues[d-1] = item
//             }else if(maxValues[d-1] < item ){
//                 maxValues[d-1] = Math.max(item,maxValues[d-1])   
//             }
//         }
//     }

//     return maxValues;
// }

// console.log(rec(arr, 1, []));
// [10, 60, 50]


// 3. Nested Array — Calculate the Product of Numbers at Each Level
// // Return an array containing the product of all numbers at each depth.
// const arr = [
//     2,
//     5,
//     [3, 4],
//     [5, [6, 7]]
// ];

// // Expected output: [2, 60, 42]


// function rec(arr,d,prodArr){
//     for(let item of arr){
//         if(Array.isArray(item)){
//             rec(item,d+1,prodArr);
//         }else{
//             if(prodArr[d-1] === undefined){
//                 prodArr[d-1] = item; 
//             }else{
//                 prodArr[d-1] = prodArr[d-1] * item;
//             }
//         }
//     }
//     return prodArr;
// }

// console.log(rec(arr,1,[]))

// Return the number that appears at the greatest nesting depth.

const arr = [
    10,
    [20, 30],
    [40, [5, 90, 60]]
];

// Output: 90


function maxD(arr,d){
    let max = 0
    for(let item of arr){
        if(Array.isArray(item)){
            max = Math.max(maxD(item,d),max);
        }
    }
    return max+1
}

function rec(arr,d,maxD){
    let max = -Infinity;
    for(let item of arr){
        if(Array.isArray(item)){
            max = Math.max(max, rec(item, d + 1, maxD));
        }else{
            if(maxD == d){
                max = Math.max(item,max);
            }
        }
    }
    return max
    
}


console.log(rec(arr,1,maxD(arr,0)))