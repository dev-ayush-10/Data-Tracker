// 10. Count all occurrences in a nested array
// const arr = [1, [2, 1, [3, 1]], [1, 4]];

// // Target: 1
// // Output: 4

// function rec(arr){
//     let c=0;
//     for(let item of arr){
//         if(Array.isArray(item)){
//             c+=rec(item)
//         }else{
//             if(item == 1){
//                 c++;
//             }
//         }
//     }
//     return c;

// }

// console.log(rec(arr))

// sum of digits using rec? 


function rec(num){
    let sum = 0;
    if(num< 10){
        return num
    }

    sum+= num % 10 + rec(Math.floor(num/10));
    return sum;

}

console.log(rec(1234))