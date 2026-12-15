let arr = [1, [2, [3, 4], 5], [6, 7]];
function flatten(arr){
    let result = []
    for(let element of arr){
        if(Array.isArray(element)){
            result.push(...flatten(element));
        }else{
            result.push(element);
        }
    }
    return result;
}
console.log(flatten(arr));