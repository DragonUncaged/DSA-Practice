import type { Problem } from '@/lib/types'

export const sortColors: Problem = {
  id: 'sort-colors',
  title: 'Sort Colors',
  group: 'Array',
  pattern: 'Dutch National Flag',
  difficulty: 'Medium',
  leetcode: 'https://leetcode.com/problems/sort-colors/',
  statement:
    'An array `nums` holds only the values `0`, `1` and `2` (red, white and blue). Sort it in place so all the 0s come first, then the 1s, then the 2s, and return `nums`. Do it without the library sort, and ideally in one pass with constant extra memory.',
  constraints: ['1 <= nums.length <= 300', 'nums[i] is 0, 1 or 2'],
  signature: { fn: 'sortColors', params: [{ name: 'nums', type: 'int[]' }], ret: 'int[]' },
  tests: [
    { args: [[2, 0, 2, 1, 1, 0]], expect: [0, 0, 1, 1, 2, 2] },
    { args: [[2, 0, 1]], expect: [0, 1, 2] },
    { args: [[0]], expect: [0], note: 'a single element' },
    { args: [[1]], expect: [1] },
    { args: [[2, 2, 2]], expect: [2, 2, 2], note: 'one colour only' },
    { args: [[2, 1]], expect: [1, 2] },
    { args: [[1, 0, 1, 0]], expect: [0, 0, 1, 1], note: 'no 2s at all' },
    { args: [[2, 0, 2, 0]], expect: [0, 0, 2, 2], note: 'no 1s at all' },
    { args: [[0, 1, 2, 0, 1, 2, 0]], expect: [0, 0, 0, 1, 1, 2, 2] },
    { args: [[2, 2, 1, 1, 0, 0]], expect: [0, 0, 1, 1, 2, 2], note: 'fully reversed' },
    {
      args: [Array.from({ length: 300 }, (_, i) => 2 - (i % 3))],
      expect: [...Array(100).fill(0), ...Array(100).fill(1), ...Array(100).fill(2)],
      note: 'the longest input',
    },
  ],
  demo: [[2, 0, 2, 1, 1, 0]],
  scale: (n) => [Array.from({ length: n }, (_, i) => (i * 7) % 3)],
  starter: {
    js: `function sortColors(nums) {
  // nums: number[]  ->  number[] (sort nums in place and return it)
}
`,
    cpp: `vector<int> sortColors(vector<int>& nums) {
    // sort nums in place and return it
}
`,
  },

  solutions: [
    {
      id: 'comparison-sort',
      label: 'Use a general comparison sort',
      kind: 'brute',
      time: 'O(n log n)',
      space: 'O(log n)',
      blurb:
        'Sorting is the obvious answer and it is correct. It also ignores the one fact the problem gives you: there are only three distinct values. A comparison sort cannot use that, so it pays n log n for work that needs only n. Interviewers usually rule it out up front.',
      code: {
        cpp: {
          lines: [
            'vector<int> sortColors(vector<int>& nums) {',
            '    sort(nums.begin(), nums.end());',
            '    return nums;',
            '}',
          ],
        },
        js: {
          lines: [
            'function sortColors(nums) {',
            '  return nums.sort((a, b) => a - b);',
            '}',
          ],
        },
      },

      run([nums]: [number[]], c) {
        return nums.sort((a, b) => {
          c.ops++
          return a - b
        })
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'count-and-rewrite',
      label: 'Count each colour, then rewrite the array',
      kind: 'better',
      time: 'O(n)',
      space: 'O(1)',
      blurb:
        'With only three values, counting beats comparing. One pass counts the 0s, 1s and 2s, and a second pass writes that many of each back in order. It is linear and uses three counters, but it reads the array twice, and it only works because the values themselves carry no other data.',
      code: {
        cpp: {
          lines: [
            'vector<int> sortColors(vector<int>& nums) {',
            '    int count[3] = {0, 0, 0};',
            '    for (int x : nums) count[x]++;',
            '    int k = 0;',
            '    for (int v = 0; v < 3; ++v)',
            '        while (count[v]--) nums[k++] = v;',
            '    return nums;',
            '}',
          ],
        },
        js: {
          lines: [
            'function sortColors(nums) {',
            '  const count = [0, 0, 0];',
            '  for (const x of nums) count[x]++;',
            '  let k = 0;',
            '  for (let v = 0; v < 3; v++) {',
            '    for (let t = 0; t < count[v]; t++) nums[k++] = v;',
            '  }',
            '  return nums;',
            '}',
          ],
        },
      },

      run([nums]: [number[]], c) {
        const count = [0, 0, 0]
        for (const x of nums) {
          c.ops++
          count[x]++
        }
        let k = 0
        for (let v = 0; v < 3; v++) {
          for (let t = 0; t < count[v]; t++) {
            c.ops++
            nums[k++] = v
          }
        }
        return nums
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'dutch-national-flag',
      label: 'Three pointers in one pass (Dutch national flag)',
      kind: 'optimal',
      time: 'O(n)',
      space: 'O(1)',
      blurb:
        'Keep three regions: everything before `low` is 0, everything after `high` is 2, and `mid` walks the unknown part between them. A 0 at `mid` is swapped back to `low` and both move on. A 1 is already where it belongs, so only `mid` moves. A 2 is swapped out to `high`, and `mid` stays put, because the value that came back from `high` has not been looked at yet. That last detail is the bug most people write. Every element is settled in one pass.',
      code: {
        cpp: {
          lines: [
            'vector<int> sortColors(vector<int>& nums) {',
            '    int low = 0, mid = 0, high = (int)nums.size() - 1;',
            '    while (mid <= high) {',
            '        if (nums[mid] == 0) swap(nums[low++], nums[mid++]);',
            '        else if (nums[mid] == 1) mid++;',
            '        else swap(nums[mid], nums[high--]);',
            '    }',
            '    return nums;',
            '}',
          ],
        },
        js: {
          lines: [
            'function sortColors(nums) {',
            '  let low = 0, mid = 0, high = nums.length - 1;',
            '  while (mid <= high) {',
            '    if (nums[mid] === 0) {',
            '      [nums[low], nums[mid]] = [nums[mid], nums[low]];',
            '      low++;',
            '      mid++;',
            '    } else if (nums[mid] === 1) {',
            '      mid++;',
            '    } else {',
            '      [nums[mid], nums[high]] = [nums[high], nums[mid]];',
            '      high--;',
            '    }',
            '  }',
            '  return nums;',
            '}',
          ],
        },
      },

      run([nums]: [number[]], c) {
        let low = 0
        let mid = 0
        let high = nums.length - 1
        while (mid <= high) {
          c.ops++
          if (nums[mid] === 0) {
            ;[nums[low], nums[mid]] = [nums[mid], nums[low]]
            low++
            mid++
          } else if (nums[mid] === 1) {
            mid++
          } else {
            ;[nums[mid], nums[high]] = [nums[high], nums[mid]]
            high--
          }
        }
        return nums
      },
    },
  ],
}
