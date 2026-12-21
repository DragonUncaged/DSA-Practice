import type { Problem } from '@/lib/types'

export const nextPermutation: Problem = {
  id: 'next-permutation',
  title: 'Next Permutation',
  group: 'Array',
  pattern: 'Pivot + Reverse Suffix',
  difficulty: 'Medium',
  leetcode: 'https://leetcode.com/problems/next-permutation/',
  statement:
    'Rearrange `nums` into the next permutation in lexicographic order, the smallest arrangement that is strictly larger than the current one. If `nums` is already the largest arrangement, wrap around to the smallest one, sorted ascending. Do it in place with constant extra memory, and return `nums`.',
  constraints: ['1 <= nums.length <= 100', '0 <= nums[i] <= 100'],
  signature: { fn: 'nextPermutation', params: [{ name: 'nums', type: 'int[]' }], ret: 'int[]' },
  tests: [
    { args: [[1, 2, 3]], expect: [1, 3, 2] },
    { args: [[3, 2, 1]], expect: [1, 2, 3], note: 'the largest arrangement wraps to the smallest' },
    { args: [[1, 1, 5]], expect: [1, 5, 1], note: 'duplicates' },
    { args: [[1]], expect: [1], note: 'a single element is its own next permutation' },
    { args: [[1, 3, 2]], expect: [2, 1, 3], note: 'the pivot is the first element' },
    { args: [[2, 3, 1]], expect: [3, 1, 2] },
    { args: [[5, 1, 1]], expect: [1, 1, 5], note: 'wraps around with duplicates' },
    { args: [[2, 2, 2]], expect: [2, 2, 2], note: 'every arrangement is the same' },
    { args: [[1, 2, 3, 6, 5, 4]], expect: [1, 2, 4, 3, 5, 6], note: 'swap with the smallest larger value, then reverse the suffix' },
    { args: [[0, 0, 4, 2, 1, 0]], expect: [0, 1, 0, 0, 2, 4] },
    { args: [[1, 5, 8, 4, 7, 6, 5, 3, 1]], expect: [1, 5, 8, 5, 1, 3, 4, 6, 7] },
  ],
  demo: [[1, 2, 3, 6, 5, 4]],
  scale: (n) => [Array.from({ length: n }, (_, i) => n - i)],
  starter: {
    js: `function nextPermutation(nums) {
  // nums: number[]  ->  number[] (rearrange nums in place and return it)
}
`,
    cpp: `vector<int> nextPermutation(vector<int>& nums) {
    // rearrange nums in place and return it
}
`,
  },

  solutions: [
    {
      id: 'pivot-swap-reverse',
      label: 'Find the pivot, swap it up, reverse the suffix',
      kind: 'optimal',
      time: 'O(n)',
      space: 'O(1)',
      blurb:
        'Read from the right. The longest suffix that never increases is already at its largest, so nothing inside it can grow. The element just before it, the pivot, is the one that has to change: swap it with the smallest suffix value that is still bigger than it, and the suffix stays non-increasing. Reversing the suffix then turns it into its smallest arrangement. With no pivot at all, the whole array is the largest permutation and reversing it gives the smallest. Listing every permutation to find the next one is n! work, which is why this is the only rung worth showing.',
      code: {
        cpp: {
          lines: [
            'vector<int> nextPermutation(vector<int>& nums) {',
            '    int n = nums.size(), i = n - 2;',
            '    while (i >= 0 && nums[i] >= nums[i + 1]) --i;',
            '    if (i >= 0) {',
            '        int j = n - 1;',
            '        while (nums[j] <= nums[i]) --j;',
            '        swap(nums[i], nums[j]);',
            '    }',
            '    reverse(nums.begin() + i + 1, nums.end());',
            '    return nums;',
            '}',
          ],
        },
        js: {
          lines: [
            'function nextPermutation(nums) {',
            '  let i = nums.length - 2;',
            '  while (i >= 0 && nums[i] >= nums[i + 1]) i--;',
            '  if (i >= 0) {',
            '    let j = nums.length - 1;',
            '    while (nums[j] <= nums[i]) j--;',
            '    [nums[i], nums[j]] = [nums[j], nums[i]];',
            '  }',
            '  for (let l = i + 1, r = nums.length - 1; l < r; l++, r--) {',
            '    [nums[l], nums[r]] = [nums[r], nums[l]];',
            '  }',
            '  return nums;',
            '}',
          ],
        },
      },

      run([nums]: [number[]], c) {
        let i = nums.length - 2
        while (i >= 0 && nums[i] >= nums[i + 1]) {
          c.ops++
          i--
        }
        if (i >= 0) {
          let j = nums.length - 1
          while (nums[j] <= nums[i]) {
            c.ops++
            j--
          }
          ;[nums[i], nums[j]] = [nums[j], nums[i]]
        }
        for (let l = i + 1, r = nums.length - 1; l < r; l++, r--) {
          c.ops++
          ;[nums[l], nums[r]] = [nums[r], nums[l]]
        }
        return nums
      },
    },
  ],
}
