// https://neetcode.io/problems/buy-and-sell-crypto/history?list=neetcode150&submissionIndex=2
// Greedy based question 

class Solution {
    /**
     * @param {number[]} prices
     * @return {number}
     */
    maxProfit(prices) {
        let diff = 0;
        let profit = 0;
        for (let i =0; i<prices.length; i++){
            for(let j=i+1; j<prices.length; j++){
                diff = prices[j] - prices[i];
                profit = Math.max(profit,diff)
            }
        }
        return profit;
    }
}



// Instead of checking every buying day against every selling day:
// 1. Keep track of the minimum price encountered so far.
// 2. At every new day, calculate potential profit by selling today.
// 3. Update maximum profit.
// 4. Continue until the array ends.


class Solution {
    /**
     * @param {number[]} prices
     * @return {number}
     */
    maxProfit(prices) {
        let diff = 0;
        let profit = 0;
        let minPrice = 9999999;
        for (let i =0; i<prices.length; i++){
            minPrice = Math.min(prices[i],minPrice)
           diff = prices[i] - minPrice;
           profit = Math.max(profit,diff)
        }
        return profit;
    }
}

// Instead of checking every buying day against every selling day:
// 1. Keep track of the minimum price encountered so far.
// 2. At every new day, calculate potential profit by selling today.
// 3. Update maximum profit.
// 4. Continue until the array ends.