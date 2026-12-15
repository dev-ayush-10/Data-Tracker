// https://neetcode.io/problems/anagram-groups/question?list=neetcode150
const strs = ["act","pots","tops","cat","stop","hat"]
// Output: [["hat"],["act", "cat"],["stop", "pots", "tops"]]

// let obj = {} // O m * nlogn
// for(let str of strs){
//     let key = str.split('').sort().join();
//     if(obj[key]){
//         obj[key].push(str)
//     }else{
//         obj[key] = [str]
//     }
// }
// console.log(obj)

// for(let word in obj){
//     // console.log(obj[word])
//     // if(){}
// }

function groupAnagrams(strs) { // O m * n
    let obj = {};
    for (let str of strs) {
        // Create frequency array of 26 characters
        let count = new Array(26).fill(0);

        // Count character frequencies
        for (let char of str) {
            let index = char.charCodeAt(0) - 97;
            count[index]++;
        }
        // Generate unique key
        let key = count.join("#");
        console.log(key)
        // Create group if key doesn't exist
        if (!obj[key]) {
            obj[key] = [];
        }

        // Add original string to group
        obj[key].push(str);
    }
    console.log(obj)

    return Object.values(obj);
}

console.log(
    groupAnagrams(["act", "pots", "tops", "cat", "stop", "hat"])
);