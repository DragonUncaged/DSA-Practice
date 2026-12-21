import type { Problem } from '@/lib/types'

export const slidingWindowMaximum: Problem = {
  id: 'sliding-window-maximum',
  title: 'Sliding Window Maximum',
  group: 'Array',
  pattern: 'Monotonic Deque',
  difficulty: 'Hard',
  leetcode: 'https://leetcode.com/problems/sliding-window-maximum/',
  statement:
    'A window of size `k` slides over `nums` from the left end to the right end, one position at a time. Return the maximum of the window at every position, which gives `nums.length - k + 1` values.',
  constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4', '1 <= k <= nums.length'],
  signature: {
    fn: 'maxSlidingWindow',
    params: [
      { name: 'nums', type: 'int[]' },
      { name: 'k', type: 'int' },
    ],
    ret: 'int[]',
  },
  tests: [
    { args: [[1, 3, -1, -3, 5, 3, 6, 7], 3], expect: [3, 3, 5, 5, 6, 7] },
    { args: [[1], 1], expect: [1], note: 'a single element' },
    { args: [[1, -1], 1], expect: [1, -1], note: 'k = 1 returns the array itself' },
    { args: [[9, 11], 2], expect: [11] },
    { args: [[4, -2], 2], expect: [4], note: 'the maximum is the oldest value' },
    { args: [[7, 2, 4], 2], expect: [7, 4], note: 'the maximum leaves the window' },
    { args: [[1, 3, 1, 2, 0, 5], 3], expect: [3, 3, 2, 5] },
    { args: [[5, 5, 5, 5], 2], expect: [5, 5, 5], note: 'equal values' },
    { args: [[1, 2, 3, 4, 5], 5], expect: [5], note: 'the window is the whole array' },
    { args: [[10, 9, 8, 7, 6], 2], expect: [10, 9, 8, 7], note: 'falling, so every value waits its turn' },
    { args: [[-7, -8, 7, 5, 7, 1, 6, 0], 4], expect: [7, 7, 7, 7, 7] },
  ],
  demo: [[1, 3, -1, -3, 5, 3, 6, 7], 3],
  scale: (n) => [Array.from({ length: n }, (_, i) => (i * 37) % 101), Math.max(1, n >> 2)],
  starter: {
    js: `function maxSlidingWindow(nums, k) {
  // nums: number[], k: number  ->  number[]
}
`,
    cpp: `vector<int> maxSlidingWindow(vector<int>& nums, int k) {
    // your code here
}
`,
  },

  solutions: [
    {
      id: 'rescan-window',
      label: 'Rescan every window',
      kind: 'brute',
      time: 'O(n * k)',
      space: 'O(1)',
      blurb:
        'For each starting position, scan the `k` values of that window and keep the largest. It is the statement written as code. Neighbouring windows share `k - 1` values, though, and this reads all of them again, so a large window over a long array costs up to about 2.5 billion steps.',
      code: {
        cpp: {
          lines: [
            'vector<int> maxSlidingWindow(vector<int>& nums, int k) {',
            '    vector<int> out;',
            '    for (int i = 0; i + k <= (int)nums.size(); ++i) {',
            '        int best = nums[i];',
            '        for (int j = i; j < i + k; ++j) best = max(best, nums[j]);',
            '        out.push_back(best);',
            '    }',
            '    return out;',
            '}',
          ],
        },
        js: {
          lines: [
            'function maxSlidingWindow(nums, k) {',
            '  const out = [];',
            '  for (let i = 0; i + k <= nums.length; i++) {',
            '    let best = nums[i];',
            '    for (let j = i; j < i + k; j++) best = Math.max(best, nums[j]);',
            '    out.push(best);',
            '  }',
            '  return out;',
            '}',
          ],
        },
      },

      run([nums, k]: [number[], number], c) {
        const out: number[] = []
        for (let i = 0; i + k <= nums.length; i++) {
          let best = nums[i]
          for (let j = i; j < i + k; j++) {
            c.ops++
            best = Math.max(best, nums[j])
          }
          out.push(best)
        }
        return out
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'monotonic-deque',
      label: 'Deque of indices with falling values',
      kind: 'optimal',
      time: 'O(n)',
      space: 'O(k)',
      blurb:
        'A value that has a larger value to its right inside the window can never be a maximum again, because the larger one stays in the window at least as long. So keep a deque of indices whose values fall from front to back. A new index first pops every smaller or equal value off the back, then joins at the back. The front leaves once it slides out of the window, and the front is always the current maximum. Every index enters and leaves the deque once, so the scan is linear. In JavaScript a moving `head` index stands in for removing from the front, since `shift` is linear.',
      code: {
        cpp: {
          lines: [
            'vector<int> maxSlidingWindow(vector<int>& nums, int k) {',
            '    deque<int> dq;  // indices, values falling',
            '    vector<int> out;',
            '    for (int i = 0; i < (int)nums.size(); ++i) {',
            '        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();',
            '        while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();',
            '        dq.push_back(i);',
            '        if (i >= k - 1) out.push_back(nums[dq.front()]);',
            '    }',
            '    return out;',
            '}',
          ],
        },
        js: {
          lines: [
            'function maxSlidingWindow(nums, k) {',
            '  const dq = [];  // indices, values falling',
            '  let head = 0;   // dq[head] is the front',
            '  const out = [];',
            '  for (let i = 0; i < nums.length; i++) {',
            '    if (head < dq.length && dq[head] <= i - k) head++;',
            '    while (dq.length > head && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();',
            '    dq.push(i);',
            '    if (i >= k - 1) out.push(nums[dq[head]]);',
            '  }',
            '  return out;',
            '}',
          ],
        },
      },

      run([nums, k]: [number[], number], c) {
        const dq: number[] = []
        let head = 0
        const out: number[] = []
        for (let i = 0; i < nums.length; i++) {
          c.ops++
          if (head < dq.length && dq[head] <= i - k) head++
          while (dq.length > head && nums[dq[dq.length - 1]] <= nums[i]) {
            c.ops++
            dq.pop()
          }
          dq.push(i)
          if (i >= k - 1) out.push(nums[dq[head]])
        }
        return out
      },
    },
  ],
}
