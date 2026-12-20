// count level of nesting
// const arr = [1, [2, [3, 4,[4,99],54], 5], [6, 7,10,3]];

// function rec(arr){
//     let c = 1;
//     for(let item of arr){
//         if(Array.isArray(item)){
//             c = Math.max(c,rec(item) + 1)
//         }   
//     }    
//     return c;
// }

// console.log(rec(arr));



// 7. Count occurrences of a target number
// const arr = [1,2, [2, 3, 10, [2, 4,10]], [2, 5, [2,5,10]]];

// const target = 2;

// function rec(arr){
//     let count = 0;
//     for(let item of arr){
//         if(Array.isArray(item)){
//             count += rec(item);
//         }else{
//             if(item == target){
//                 count++;
//             }
//         }
//     }
//     return count;
// }

// console.log(rec(arr));



// smallest number here 
// const arr = [2, [2, 3, 10, [2, 4,10]], [2, 5, [2,5,10,55]]];

// function rec(arr){
//     let min = Infinity;
//     for(let item of arr){
//         if(Array.isArray(item)){
//             min = Math.min(min,rec(item))
//         }else{
//             min = Math.min(item,min)
//         }
//     }
//     return min
// }

// console.log(rec(arr),'ans')

const arr = [1,2,3,4,5,6,7];

function rec(arr,left,right){
    if(left >=right){
        return;
    }
    [arr[left],arr[right]] = [arr[right],arr[left]]
    rec(arr,left+1,right-1)
    return arr;
}

console.log(rec(arr,0,arr.length-1))




