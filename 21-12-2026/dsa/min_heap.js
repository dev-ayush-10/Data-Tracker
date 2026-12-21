// 21-12-2026 — Min-heap + "K-th largest" pattern
// Run: node 21-12-2026/dsa/min_heap.js
//
// PART 1: Lesson (read top to bottom, code is complete)
// PART 2: Practice problem (your turn, tests at the bottom)


// ═════════════════════════════════════════════════════════════
// PART 1 — LESSON
// ═════════════════════════════════════════════════════════════

// ── 1. What is a min-heap? ───────────────────────────────────
// A binary tree with ONE rule: every parent is <= its children.
// So the SMALLEST value is always at the top (the root).
//
//              1
//            /   \
//           3     2
//          / \   /
//         7   4 5
//
// It is NOT fully sorted (3 and 2 are in "wrong" order, that's fine).
// We only care that the top is the minimum. That's why it's cheap:
//   peek (look at min)   -> O(1)
//   push (add a value)   -> O(log n)
//   pop  (remove min)    -> O(log n)

// ── 2. Stored in a plain array ───────────────────────────────
// The tree above, read level by level, left to right:
//
//   index:  0  1  2  3  4  5
//   value: [1, 3, 2, 7, 4, 5]
//
// For the item at index i:
//   parent      = Math.floor((i - 1) / 2)
//   left child  = 2*i + 1
//   right child = 2*i + 2
//
// e.g. 4 is at index 4 -> parent index 1 (value 3). 3 <= 4, rule holds.

// ── 3. push: add at the end, then "bubble up" ────────────────
// Put the new value at the end of the array. While it's smaller than
// its parent, swap them. It climbs until the rule holds again.
//
// push(0) into [1, 3, 2, 7, 4, 5]:
//   [1, 3, 2, 7, 4, 5, 0]   0 at index 6, parent index 2 (value 2) -> swap
//   [1, 3, 0, 7, 4, 5, 2]   0 at index 2, parent index 0 (value 1) -> swap
//   [0, 3, 1, 7, 4, 5, 2]   0 at the root, stop

// ── 4. pop: take the root, move the last item up, "sink down" ─
// The min is at index 0. Remove it like this:
//   1) Remember arr[0] (the answer).
//   2) Move the LAST item into index 0 (keeps the tree shape complete).
//   3) While it's bigger than its smaller child, swap with that child.
//
// pop() from [0, 3, 1, 7, 4, 5, 2]:
//   take 0; move last (2) to the top -> [2, 3, 1, 7, 4, 5]
//   2 vs children 3 and 1 -> smaller child is 1 -> swap -> [1, 3, 2, 7, 4, 5]
//   2 now at index 2, child index 5 (value 5) -> 2 <= 5, stop

class MinHeap {
    constructor() {
        this.heap = [];
    }

    size() {
        return this.heap.length;
    }

    peek() {
        return this.heap[0];
    }

    push(val) {
        this.heap.push(val);
        this.bubbleUp(this.heap.length - 1);
    }

    pop() {
        const h = this.heap;
        if (h.length === 0) return undefined;
        const min = h[0];
        const last = h.pop();
        if (h.length > 0) {
            h[0] = last;
            this.sinkDown(0);
        }
        return min;
    }

    bubbleUp(i) {
        const h = this.heap;
        while (i > 0) {
            const parent = Math.floor((i - 1) / 2);
            if (h[i] >= h[parent]) break;           // rule holds, stop
            [h[i], h[parent]] = [h[parent], h[i]];
            i = parent;
        }
    }

    sinkDown(i) {
        const h = this.heap;
        while (true) {
            const left = 2 * i + 1;
            const right = 2 * i + 2;
            let smallest = i;
            if (left < h.length && h[left] < h[smallest]) smallest = left;
            if (right < h.length && h[right] < h[smallest]) smallest = right;
            if (smallest === i) break;              // smaller than both children, stop
            [h[i], h[smallest]] = [h[smallest], h[i]];
            i = smallest;
        }
    }
}

// ── 5. The trick: K-th largest with a MIN-heap of size k ─────
// Why MIN-heap for the LARGEST? Keep only the k biggest numbers seen so far.
// The smallest of those k sits on top, it's the "gatekeeper":
//   - new number bigger than the top? it deserves a spot: pop the top, push it.
//   - otherwise: ignore it, it can't be in the top k.
// At the end, the heap holds the k largest, and its top (the smallest
// of them) is exactly the k-th largest.
//
// Dry run: nums = [3, 2, 1, 5, 6, 4], k = 2
//
//   num | action                     | heap (top first) | top
//   ----|----------------------------|------------------|----
//    3  | heap not full -> push      | [3]              | 3
//    2  | heap not full -> push      | [2, 3]           | 2
//    1  | 1 <= top 2 -> ignore       | [2, 3]           | 2
//    5  | 5 > top 2 -> pop 2, push 5 | [3, 5]           | 3
//    6  | 6 > top 3 -> pop 3, push 6 | [5, 6]           | 5
//    4  | 4 <= top 5 -> ignore       | [5, 6]           | 5
//
//   answer = top = 5   (sorted: 6, 5, 4, 3, 2, 1 -> 2nd largest is 5) ✓
//
// Cost: n numbers x O(log k) per push/pop = O(n log k).
// Heap never holds more than k items, so memory is O(k).

function kthLargest(nums, k) {
    const heap = new MinHeap();
    for (const num of nums) {
        if (heap.size() < k) {
            heap.push(num);
        } else if (num > heap.peek()) {
            heap.pop();
            heap.push(num);
        }
    }
    return heap.size() === k ? heap.peek() : null;
}

console.log('— Lesson demo —');
console.log(kthLargest([3, 2, 1, 5, 6, 4], 2));          // 5
console.log(kthLargest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4)); // 4 (duplicates count here)
console.log(kthLargest([1, 2], 5));                      // null (not enough numbers)


// ═════════════════════════════════════════════════════════════
// PART 2 — YOUR PROBLEM: K-th largest in a STREAM
// ═════════════════════════════════════════════════════════════
// (LeetCode 703: https://leetcode.com/problems/kth-largest-element-in-a-stream/)
//
// Numbers arrive one at a time (like live scores). After EVERY new number,
// you must report the k-th largest seen so far.
//
// Build a class:
//   new KthLargestStream(k, nums)  -> k, and the numbers already seen
//   .add(val)                      -> adds val, returns the current k-th largest
//
// Example: k = 3, nums = [4, 5, 8, 2]
//   add(3)  -> 4    seen: 8 5 4 3 2        3rd largest = 4
//   add(5)  -> 5    seen: 8 5 5 4 3 2      3rd largest = 5
//   add(10) -> 5    seen: 10 8 5 5 4 3 2   3rd largest = 5
//   add(9)  -> 8
//   add(4)  -> 8
//
// Rules:
// - Duplicates count (5 and 5 are two separate numbers here).
// - You may assume there are at least k numbers by the time add() returns.
// - Re-sorting everything on every add() is O(n log n) PER CALL. Too slow.
//   Use the MinHeap class above so each add() is O(log k).
//
// Hints:
// - Which data should the class keep between add() calls? (Only k items!)
// - The constructor can just add() each number from nums.
// - add() is the same "gatekeeper" logic as kthLargest() above, one number at a time.

class KthLargestStream {
    constructor(k, nums) {
        // your code here
    }

    add(val) {
        // your code here
    }
}

// Bonus (after the tests pass): go back to Q1 in dsa.js (kthLargestUnique)
// and solve it with this MinHeap in O(n log k).
// Careful: there, duplicates count ONCE. How do you stop the same
// number from going into the heap twice? (Hint: a Set of what's in the heap.)


// ─────────────────────────────────────────────────────────────
// Tests — don't edit below
// ─────────────────────────────────────────────────────────────
function check(label, got, expected) {
    const ok = got === expected;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}  -> got ${got}, expected ${expected}`);
}

console.log('\n— Your tests —');
const s1 = new KthLargestStream(3, [4, 5, 8, 2]);
check('k=3 add(3) ', s1.add(3), 4);
check('k=3 add(5) ', s1.add(5), 5);
check('k=3 add(10)', s1.add(10), 5);
check('k=3 add(9) ', s1.add(9), 8);
check('k=3 add(4) ', s1.add(4), 8);

const s2 = new KthLargestStream(1, []);
check('k=1 add(-3)', s2.add(-3), -3);
check('k=1 add(-2)', s2.add(-2), -2);
check('k=1 add(-4)', s2.add(-4), -2);
check('k=1 add(0) ', s2.add(0), 0);
check('k=1 add(4) ', s2.add(4), 4);

const s3 = new KthLargestStream(2, [0]);
check('k=2 add(-1)', s3.add(-1), -1);
check('k=2 add(1) ', s3.add(1), 0);
check('k=2 add(-2)', s3.add(-2), 0);
check('k=2 add(3) ', s3.add(3), 1);
