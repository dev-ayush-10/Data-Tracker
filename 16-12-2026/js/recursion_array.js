// // 1. Largest Number in a Nested Array (Including Negative Numbers)
// let arr = [ -10, [-20, [-3, -40], -5], [-6, [-7, -1]] ]

// function largest(arr){
//     let max = -Infinity;
//     for(let item of arr){
//         if(Array.isArray(item)){
//             max = Math.max(max,largest(item))
//         }else{
//             max = Math.max(item,max)
//         }
//     }
//     return max;
// }
// console.log(
// largest(arr)
// )


// Next challenge: Count only even numbers in a nested array

// let arr = [1, [2, [3, 4], 5], [6, [7, 8, 9]]];

// function count_even(arr){
//     let c = 0;
//     for(let item of arr){
//         if(Array.isArray(item)){

//             c += count_even(item)

//         }else{
//             if(item % 2 == 0){c++}
//         }
//     }
//     return c;
// }

// console.log(count_even(arr))


// Next challenge: Count numbers greater than 10

// let arr = [5, [12, [3, 40], 15], [6, [17, 8, 25]]];

// function count_greater(arr){
//     let c = 0;
//     for(let item of arr){
//         if(Array.isArray(item)){

//             c +=count_greater(item)

//         }else{
//             if(item > 10){
//                 c++;
//             }
//         }
//     }
//     return c;
// }
// console.log(count_greater(arr))



// Next problem: Find the smallest number in a deeply nested array

function smallest(arr) {
    let min = Infinity;

    for(let item of arr){
        if(Array.isArray(item)){
            min = Math.min(smallest(item),min)
        }else{
            min = Math.min(min,item)
        }
    }
    return min;
}

const arr = [10, [20, [3, 40], 5], [6, [7, 1]]];
console.log(smallest(arr)); // 1
console.log(smallest([[1, 2], 0])); // 0
console.log(smallest([10000000, 20000000])); // 10000000



