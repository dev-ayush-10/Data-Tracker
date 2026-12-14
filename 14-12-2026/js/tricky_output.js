// event loop node js specific
// https://www.youtube.com/watch?v=L18RHG2DwwA
// Good explaination of event loop and callbacks 

// https://www.youtube.com/watch?v=8zKuNo4ay8E
// https://www.youtube.com/watch?v=2WJL19wDH68
// https://www.youtube.com/watch?v=btj35dh3_U8

// q1
// console.log("1");

// Promise.resolve().then(() => {
//     console.log("2");

//     process.nextTick(() => {
//         console.log("3");
//     });

//     Promise.resolve().then(() => {
//         console.log("4");
//     });
// });

// process.nextTick(() => {
//     console.log("5");

//     Promise.resolve().then(() => {
//         console.log("6");
//     });
// });

// console.log("7");


// q2
// console.log("1"); //
// process.nextTick(() => {
//     console.log("2"); //
//     Promise.resolve().then(() => {  
//         console.log("3");
//         process.nextTick(() => {
//             console.log("4");
//         });
//         Promise.resolve().then(() => {
//             console.log("5");
//         });
//     });
//     process.nextTick(() => { //
//         console.log("6");
//     });
// });
// Promise.resolve().then(() => {
//     console.log("7"); //
//     process.nextTick(() => {
//         console.log("8");
//     });
//     Promise.resolve().then(() => {
//         console.log("9");
//     });
// });
// console.log("10"); 

//q3
// const fs = require("fs");
// console.log("A");
// fs.readFile(__filename, () => {
//     console.log("B");
//     setTimeout(() => {
//         console.log("C");
//         process.nextTick(() => console.log("D"));
//         Promise.resolve().then(() => console.log("E"));
//     }, 0);
//     setImmediate(() => {
//         console.log("F");
//         Promise.resolve().then(() => console.log("H"));
//         process.nextTick(() => console.log("G"));
//     });

//     process.nextTick(() => console.log("I"));

//     Promise.resolve().then(() => console.log("J"));

//     console.log("K");
// });

// console.log("L");


// 1. A nextTick scheduled inside another nextTick executes before Promise microtasks.
// 2. A nextTick scheduled inside a Promise waits until the current Promise microtask queue drains.
// 3. Promises scheduled during Promise execution join the existing queue at the end (FIFO).