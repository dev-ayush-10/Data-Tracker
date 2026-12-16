// 5. Reverse an array using recursion
// let arr = [1, 2, 3, 4, 5];
// // // Output: [5, 4, 3, 2, 1]

// function rec(left,right){
//     if(left<=right){
//         return arr;
//     }

//     [arr[left],arr[right]] = swap(arr[left],arr[right]);
//     return rec(left+1,right-1)
// }

// console.log(rec(0,arr.length-1),'cccc')
// let a = 5, b = 10;

// function swap(a,b){
//     let temp = a;
//     a = b;
//     b = temp;
//     return [a,b];
// }


const arr = [1, [2, [3, 4], 5], [6, 7]];

function rec(arr){
    let result = []
    for(let item of arr){
        if(Array.isArray(item)){
            result.push(...rec(item))
        }else{
            result.push(item);
        }
    }
    return result;
}


console.log(rec(arr))