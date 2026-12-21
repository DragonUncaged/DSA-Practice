import type { Problem } from '@/lib/types'

export const findTheDuplicateNumber: Problem = {
  id: 'find-the-duplicate-number',
  title: 'Find the Duplicate Number',
  group: 'Array',
  pattern: 'Fast and Slow Pointers',
  difficulty: 'Medium',
  leetcode: 'https://leetcode.com/problems/find-the-duplicate-number/',
  statement:
    'An array `nums` of `n + 1` integers holds values in the range `[1, n]`, so at least one value repeats. Exactly one value repeats, though it may appear more than twice. Return it without changing `nums` and with only constant extra memory.',
  constraints: [
    '1 <= n <= 10^5',
    'nums.length == n + 1',
    '1 <= nums[i] <= n',
    'Exactly one value appears more than once',
  ],
  signature: { fn: 'findDuplicate', params: [{ name: 'nums', type: 'int[]' }], ret: 'int' },
  tests: [
    { args: [[1, 3, 4, 2, 2]], expect: 2 },
    { args: [[3, 1, 3, 4, 2]], expect: 3 },
    { args: [[3, 3, 3, 3, 3]], expect: 3, note: 'the duplicate fills the whole array' },
    { args: [[1, 1]], expect: 1, note: 'the smallest input' },
    { args: [[1, 1, 2]], expect: 1 },
    { args: [[2, 1, 2]], expect: 2 },
    { args: [[1, 4, 4, 2, 4]], expect: 4, note: 'appears three times' },
    { args: [[2, 5, 9, 6, 9, 3, 8, 9, 7, 1]], expect: 9 },
    { args: [[4, 3, 1, 4, 2]], expect: 4, note: 'the cycle starts at the last value' },
    {
      args: [[...Array.from({ length: 1000 }, (_, i) => i + 1), 500]],
      expect: 500,
      note: 'a long chain into a long cycle',
    },
  ],
  demo: [[1, 3, 4, 2, 2]],
  scale: (n) => [[...Array.from({ length: n }, (_, i) => i + 1), Math.ceil(n / 2)]],
  starter: {
    js: `function findDuplicate(nums) {
  // nums: number[]  ->  number
}
`,
    cpp: `int findDuplicate(vector<int>& nums) {
    // your code here
}
`,
  },

  solutions: [
    {
      id: 'sort-a-copy',
      label: 'Sort a copy and look for neighbours that match',
      kind: 'brute',
      time: 'O(n log n)',
      space: 'O(n)',
      blurb:
        'After sorting, equal values sit next to each other, so the first pair of equal neighbours is the answer. The array may not be changed, so this has to sort a copy, which breaks the constant memory rule as well as costing n log n.',
      code: {
        cpp: {
          lines: [
            'int findDuplicate(vector<int>& nums) {',
            '    vector<int> s = nums;',
            '    sort(s.begin(), s.end());',
            '    for (size_t i = 1; i < s.size(); ++i)',
            '        if (s[i] == s[i - 1]) return s[i];',
            '    return -1;',
            '}',
          ],
        },
        js: {
          lines: [
            'function findDuplicate(nums) {',
            '  const s = [...nums].sort((a, b) => a - b);',
            '  for (let i = 1; i < s.length; i++) {',
            '    if (s[i] === s[i - 1]) return s[i];',
            '  }',
            '  return -1;',
            '}',
          ],
        },
      },

      run([nums]: [number[]], c) {
        const s = [...nums].sort((a, b) => {
          c.ops++
          return a - b
        })
        for (let i = 1; i < s.length; i++) {
          c.ops++
          if (s[i] === s[i - 1]) return s[i]
        }
        return -1
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'seen-set',
      label: 'Remember every value in a set',
      kind: 'better',
      time: 'O(n)',
      space: 'O(n)',
      blurb:
        'Walk the array once and return the first value that is already in the set. Linear time, and the array is left alone, but the set can grow to n entries, which is exactly the memory the problem asks you not to use.',
      code: {
        cpp: {
          lines: [
            'int findDuplicate(vector<int>& nums) {',
            '    unordered_set<int> seen;',
            '    for (int x : nums) {',
            '        if (seen.count(x)) return x;',
            '        seen.insert(x);',
            '    }',
            '    return -1;',
            '}',
          ],
        },
        js: {
          lines: [
            'function findDuplicate(nums) {',
            '  const seen = new Set();',
            '  for (const x of nums) {',
            '    if (seen.has(x)) return x;',
            '    seen.add(x);',
            '  }',
            '  return -1;',
            '}',
          ],
        },
      },

      run([nums]: [number[]], c) {
        const seen = new Set<number>()
        for (const x of nums) {
          c.ops++
          if (seen.has(x)) return x
          seen.add(x)
        }
        return -1
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'floyd-cycle',
      label: "Treat the array as a linked list and find the cycle (Floyd's)",
      kind: 'optimal',
      time: 'O(n)',
      space: 'O(1)',
      blurb:
        'Read each value as a pointer: index `i` points to index `nums[i]`. Every value is in `[1, n]`, so no pointer leads out of the array, and index 0 is never pointed back to, so a walk from 0 must enter a cycle. Two indices point at the same place exactly where the duplicate value is, which makes the duplicate the entrance to that cycle. A slow pointer and a fast pointer meet somewhere inside the cycle. Restart one of them from the beginning and move both one step at a time: they meet again at the entrance. This is the same idea as finding where a linked list cycle starts.',
      code: {
        cpp: {
          lines: [
            'int findDuplicate(vector<int>& nums) {',
            '    int slow = nums[0], fast = nums[0];',
            '    do {',
            '        slow = nums[slow];',
            '        fast = nums[nums[fast]];',
            '    } while (slow != fast);',
            '    slow = nums[0];',
            '    while (slow != fast) {',
            '        slow = nums[slow];',
            '        fast = nums[fast];',
            '    }',
            '    return slow;',
            '}',
          ],
        },
        js: {
          lines: [
            'function findDuplicate(nums) {',
            '  let slow = nums[0], fast = nums[0];',
            '  do {',
            '    slow = nums[slow];',
            '    fast = nums[nums[fast]];',
            '  } while (slow !== fast);',
            '  slow = nums[0];',
            '  while (slow !== fast) {',
            '    slow = nums[slow];',
            '    fast = nums[fast];',
            '  }',
            '  return slow;',
            '}',
          ],
        },
      },

      run([nums]: [number[]], c) {
        let slow = nums[0]
        let fast = nums[0]
        do {
          c.ops++
          slow = nums[slow]
          fast = nums[nums[fast]]
        } while (slow !== fast)
        slow = nums[0]
        while (slow !== fast) {
          c.ops++
          slow = nums[slow]
          fast = nums[fast]
        }
        return slow
      },
    },
  ],
}
