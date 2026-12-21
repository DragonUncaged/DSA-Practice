import type { Problem } from '@/lib/types'

export const majorityElement: Problem = {
  id: 'majority-element',
  title: 'Majority Element',
  group: 'Array',
  pattern: 'Boyer-Moore Voting',
  difficulty: 'Easy',
  leetcode: 'https://leetcode.com/problems/majority-element/',
  statement:
    'Return the majority element of `nums`, the value that appears more than `n / 2` times. The input always has one. Aim for linear time and constant extra memory.',
  constraints: [
    '1 <= nums.length <= 5 * 10^4',
    '-10^9 <= nums[i] <= 10^9',
    'A majority element always exists',
  ],
  signature: { fn: 'majorityElement', params: [{ name: 'nums', type: 'int[]' }], ret: 'int' },
  tests: [
    { args: [[3, 2, 3]], expect: 3 },
    { args: [[2, 2, 1, 1, 1, 2, 2]], expect: 2 },
    { args: [[1]], expect: 1, note: 'a single element' },
    { args: [[6, 5, 5]], expect: 5, note: 'the first value is not the answer' },
    { args: [[-1, 2, -1]], expect: -1, note: 'negative values' },
    { args: [[4, 4, 4, 4, 1, 2, 3]], expect: 4 },
    { args: [[1, 2, 3, 4, 4, 4, 4]], expect: 4, note: 'the majority all arrives at the end' },
    { args: [[1, 9, 1, 9, 1, 9, 9]], expect: 9, note: 'alternating, so the candidate keeps changing' },
    { args: [[1000000000, -1000000000, 1000000000]], expect: 1000000000, note: 'the value limits' },
    {
      args: [[...Array.from({ length: 2000 }, (_, i) => i), ...Array(2001).fill(-7)]],
      expect: -7,
      note: 'a bare majority',
    },
  ],
  demo: [[2, 2, 1, 1, 1, 2, 2]],
  scale: (n) => [Array.from({ length: n }, (_, i) => (i < Math.floor(n / 3) ? -i - 1 : 7))],
  starter: {
    js: `function majorityElement(nums) {
  // nums: number[]  ->  number
}
`,
    cpp: `int majorityElement(vector<int>& nums) {
    // your code here
}
`,
  },

  solutions: [
    {
      id: 'count-each',
      label: 'Count how often every value appears',
      kind: 'brute',
      time: 'O(n^2)',
      space: 'O(1)',
      blurb:
        'For each value, count its copies across the whole array and return the first one that clears `n / 2`. Constant memory, but quadratic: at 50,000 elements that can be over a billion comparisons.',
      code: {
        cpp: {
          lines: [
            'int majorityElement(vector<int>& nums) {',
            '    int n = nums.size();',
            '    for (int x : nums) {',
            '        int count = 0;',
            '        for (int y : nums) if (y == x) count++;',
            '        if (count > n / 2) return x;',
            '    }',
            '    return -1;',
            '}',
          ],
        },
        js: {
          lines: [
            'function majorityElement(nums) {',
            '  const n = nums.length;',
            '  for (const x of nums) {',
            '    let count = 0;',
            '    for (const y of nums) if (y === x) count++;',
            '    if (count > Math.floor(n / 2)) return x;',
            '  }',
            '  return -1;',
            '}',
          ],
        },
      },

      run([nums]: [number[]], c) {
        const n = nums.length
        for (const x of nums) {
          let count = 0
          for (const y of nums) {
            c.ops++
            if (y === x) count++
          }
          if (count > Math.floor(n / 2)) return x
        }
        return -1
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'hash-count',
      label: 'Tally counts in a hash map',
      kind: 'better',
      time: 'O(n)',
      space: 'O(n)',
      blurb:
        'One pass, keeping a count per value, and return as soon as a count passes `n / 2`. Linear time, but the map can hold close to n / 2 distinct values, so it misses the constant memory target.',
      code: {
        cpp: {
          lines: [
            'int majorityElement(vector<int>& nums) {',
            '    unordered_map<int, int> count;',
            '    int n = nums.size();',
            '    for (int x : nums)',
            '        if (++count[x] > n / 2) return x;',
            '    return -1;',
            '}',
          ],
        },
        js: {
          lines: [
            'function majorityElement(nums) {',
            '  const count = new Map();',
            '  const half = Math.floor(nums.length / 2);',
            '  for (const x of nums) {',
            '    const k = (count.get(x) || 0) + 1;',
            '    if (k > half) return x;',
            '    count.set(x, k);',
            '  }',
            '  return -1;',
            '}',
          ],
        },
      },

      run([nums]: [number[]], c) {
        const count = new Map<number, number>()
        const half = Math.floor(nums.length / 2)
        for (const x of nums) {
          c.ops++
          const k = (count.get(x) || 0) + 1
          if (k > half) return x
          count.set(x, k)
        }
        return -1
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'boyer-moore',
      label: 'Boyer-Moore voting',
      kind: 'optimal',
      time: 'O(n)',
      space: 'O(1)',
      blurb:
        'Keep one candidate and a vote count. A matching value adds a vote, any other value takes one away, and at zero votes the next value becomes the candidate. Each lost vote cancels one copy of the candidate against one other value. The majority has more copies than everything else put together, so it cannot be cancelled out completely and is the candidate left at the end. The problem promises a majority exists; without that promise you would need a second pass to check the count.',
      code: {
        cpp: {
          lines: [
            'int majorityElement(vector<int>& nums) {',
            '    int candidate = 0, votes = 0;',
            '    for (int x : nums) {',
            '        if (votes == 0) candidate = x;',
            '        votes += (x == candidate) ? 1 : -1;',
            '    }',
            '    return candidate;',
            '}',
          ],
        },
        js: {
          lines: [
            'function majorityElement(nums) {',
            '  let candidate = 0, votes = 0;',
            '  for (const x of nums) {',
            '    if (votes === 0) candidate = x;',
            '    votes += x === candidate ? 1 : -1;',
            '  }',
            '  return candidate;',
            '}',
          ],
        },
      },

      run([nums]: [number[]], c) {
        let candidate = 0
        let votes = 0
        for (const x of nums) {
          c.ops++
          if (votes === 0) candidate = x
          votes += x === candidate ? 1 : -1
        }
        return candidate
      },
    },
  ],
}
