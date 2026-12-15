    
// https://neetcode.io/problems/binary-search/question?list=neetcode150
let arr = [1,2,3,4,5,7,8,9,10,15,17] // 11 is the size
let target = 2
let left = 0, right = arr.length-1;
let found = false;
while(left <=right){
    let mid = Math.floor((left+ right)/2)
    if(arr[mid] == target ){
        console.log(mid+1);
        found = true;
        break;
    }else if(arr[mid] < target){
        left = mid + 1;
    }else{
        right = mid - 1;
    }
}
found ?   '' : console.log(-1)

// [.  [mid point]   target   ]
