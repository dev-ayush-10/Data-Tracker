    
    // https://neetcode.io/problems/binary-search/question?list=neetcode150
class Solution {
    /**
     * @param {number[]} nums
     * @param {number} target
     * @return {number}
     */
    search(nums, target) {
        let left=0, right=nums.length-1, mid;
        while(left <=right){
            mid = Math.floor((left + right)/2)
            if(target == nums[mid]){
                return mid;
            }else if(target > nums[mid]){
                left = mid + 1;
            }else {
                right = mid - 1
            }
        }
        return -1
    }
}
