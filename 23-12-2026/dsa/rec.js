// // Problem: Find the largest number at each depth
// const arr = [
//     10,
//     [20, 5, [30, 15]],
//     [6, [70, 40]],
//     [100, [50, [90, 80]]],
//     20
// ];
// // [10, 100, 70, 90]

// function rec(arr,d,ans){
//     // let ans = []
    
//     for(let item of arr){
//         if(Array.isArray(item)){
//              rec(item, d + 1,ans);
//         }else{
//             if(ans[d-1] == undefined){
//                 ans[d-1] = item;
//             }else{
//                 ans[d-1] = Math.max(item,ans[d-1])
//             }
//         }
//     }
//     return ans;
// }
// console.log(rec(arr,1,[]));


// Problem: Find all numbers that are greater than their depth


const arr = [
    5,
    [10, 2, [15, 3]],
    [20, [4, 25]],
    [30, [6, [40, 8]]]
];

// Expected output:
// [5, 10, 20, 30, 15, 25, 40]

function rec(arr){

    function helper(arr,d){
        let ans = []
        for(let item of arr){

            if(Array.isArray(item)){
                ans.push(...helper(item,d+1,ans))
            }else{
                if(d < item){
                    ans.push(item);
                }
            }
        }
        return ans;
    }
    
    return helper(arr,1,[])
}

console.log(rec(arr));





















