// // let arr = [1,2,3,4,5,10,12,45,4,66]

// // function rec(arr){
// //     let big = -Infinity;
// //     let secondBig = -Infinity;
// //     for(let item of arr){
// //         if(item > big){
// //             secondBig = big;
// //             big = item;
// //         }
// //         console.log({big,secondBig})
// //         if(item > secondBig && item < big){
// //             // secondBig = item;
// //             secondBig =  Math.max(secondBig,item)
// //         }
// //     }
// //     return {big,secondBig}
// // }


// // console.log(rec(arr))



// let arr = [10, 20, 30, 40, 50, 30, 20];

// function thirdLargest(arr) {
//     let first = -Infinity;
//     let second = -Infinity;
//     let third = -Infinity;

//     for (let item of arr) {

//         if (item === first || item === second || item === third) {
//             continue;
//         }

//         if (item > first) {
//             third = second;
//             second = first;
//             first = item;
//         } 
//         else if (item > second) {
//             third = second;
//             second = item;
//         } 
//         else if (item > third) {
//             third = item;
//         }
//     }

//     return third === -Infinity ? null : third;
// }

// console.log(thirdLargest(arr)); // 30


// 2nd smallest unique number

let arr = [10, [20, [3, 3, 4], 5], [6, [7, 1]]];

function rec(arr) {
    let min = Infinity;
    let secondMin = Infinity;

    for (let item of arr) {
        let result;

        if (Array.isArray(item)) {
            result = rec(item);
        } else {
            result = {
                min: item,
                secondMin: Infinity
            };
        }

        if (result.min < min) {
            secondMin = min;
            min = result.min;
        } else if (result.min > min && result.min < secondMin) {
            secondMin = result.min;
        }

        if (result.secondMin > min && result.secondMin < secondMin) {
            secondMin = result.secondMin;
        }
    }

    return { min, secondMin };
}

console.log(rec(arr));
// { min: 1, secondMin: 3 }