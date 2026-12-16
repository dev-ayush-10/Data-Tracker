// Problem 2: Calculate the sum of all elements in a nested array
let arr = [1, [2, [3, 4], 5], [6, 7]];

function flatten(arr){    
    let result = []
    let sum = 0;
    for(let item of arr){
        if(Array.isArray(item)){
            sum += flatten(item);
        }else{
            sum = sum + item;
        }
    }
    return sum;
}
console.log(flatten(arr))

