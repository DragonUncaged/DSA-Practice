import type { Problem } from '@/lib/types'

export const medianOfTwoSortedArrays: Problem = {
  id: 'median-of-two-sorted-arrays',
  title: 'Median of Two Sorted Arrays',
  group: 'Binary Search',
  pattern: 'Binary Search on a Partition',
  difficulty: 'Hard',
  leetcode: 'https://leetcode.com/problems/median-of-two-sorted-arrays/',
  statement:
    'Given two sorted arrays `nums1` and `nums2` of sizes `m` and `n`, return the median of all `m + n` values together. When the total is even, the median is the mean of the two middle values. The target is `O(log(m + n))` time.',
  constraints: [
    '0 <= m, n <= 1000',
    '1 <= m + n <= 2000',
    '-10^6 <= nums1[i], nums2[i] <= 10^6',
    'Both arrays are sorted in non-decreasing order',
  ],
  signature: {
    fn: 'findMedianSortedArrays',
    params: [
      { name: 'nums1', type: 'int[]' },
      { name: 'nums2', type: 'int[]' },
    ],
    ret: 'double',
  },
  tests: [
    { args: [[1, 3], [2]], expect: 2 },
    { args: [[1, 2], [3, 4]], expect: 2.5, note: 'an even total averages the middle two' },
    { args: [[], [1]], expect: 1, note: 'the first array is empty' },
    { args: [[2], []], expect: 2, note: 'the second array is empty' },
    { args: [[0, 0], [0, 0]], expect: 0 },
    { args: [[1, 2], [-1, 3]], expect: 1.5, note: 'the arrays interleave' },
    { args: [[1, 3, 5], [2, 4, 6]], expect: 3.5 },
    { args: [[1], [2, 3, 4, 5, 6]], expect: 3.5, note: 'very different lengths' },
    { args: [[1, 2, 3, 4], [5, 6, 7, 8, 9]], expect: 5, note: 'every value of one array is smaller' },
    { args: [[-5, -3, -1], [-2]], expect: -2.5, note: 'negative values' },
    { args: [[1000000], [-1000000]], expect: 0, note: 'the value limits' },
    { args: [[1, 1, 1], [1, 1, 1, 2]], expect: 1, note: 'duplicates across both arrays' },
  ],
  demo: [[1, 3, 8, 9, 15], [7, 11, 18, 19, 21, 25]],
  scale: (n) => [
    Array.from({ length: n }, (_, i) => 2 * i),
    Array.from({ length: n }, (_, i) => 2 * i + 1),
  ],
  starter: {
    js: `function findMedianSortedArrays(nums1, nums2) {
  // nums1: number[], nums2: number[]  ->  number
}
`,
    cpp: `double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
    // your code here
}
`,
  },

  solutions: [
    {
      id: 'merge-everything',
      label: 'Merge both arrays, then read the middle',
      kind: 'brute',
      time: 'O(m + n)',
      space: 'O(m + n)',
      blurb:
        'Merge the two arrays the way merge sort does, then read the middle value, or the middle two. It is easy to get right and it ignores half of what the sorted order gives you: it builds the whole merged array when only the middle is needed.',
      code: {
        cpp: {
          lines: [
            'double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {',
            '    vector<int> all;',
            '    size_t i = 0, j = 0;',
            '    while (i < nums1.size() || j < nums2.size()) {',
            '        if (j == nums2.size() || (i < nums1.size() && nums1[i] <= nums2[j]))',
            '            all.push_back(nums1[i++]);',
            '        else',
            '            all.push_back(nums2[j++]);',
            '    }',
            '    size_t t = all.size();',
            '    if (t % 2) return all[t / 2];',
            '    return (all[t / 2 - 1] + all[t / 2]) / 2.0;',
            '}',
          ],
        },
        js: {
          lines: [
            'function findMedianSortedArrays(nums1, nums2) {',
            '  const all = [];',
            '  let i = 0, j = 0;',
            '  while (i < nums1.length || j < nums2.length) {',
            '    if (j === nums2.length || (i < nums1.length && nums1[i] <= nums2[j])) {',
            '      all.push(nums1[i++]);',
            '    } else {',
            '      all.push(nums2[j++]);',
            '    }',
            '  }',
            '  const t = all.length;',
            '  if (t % 2) return all[(t - 1) / 2];',
            '  return (all[t / 2 - 1] + all[t / 2]) / 2;',
            '}',
          ],
        },
      },

      run([nums1, nums2]: [number[], number[]], c) {
        const all: number[] = []
        let i = 0
        let j = 0
        while (i < nums1.length || j < nums2.length) {
          c.ops++
          if (j === nums2.length || (i < nums1.length && nums1[i] <= nums2[j])) all.push(nums1[i++])
          else all.push(nums2[j++])
        }
        const t = all.length
        if (t % 2) return all[(t - 1) / 2]
        return (all[t / 2 - 1] + all[t / 2]) / 2
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'walk-to-the-middle',
      label: 'Walk the merge only as far as the middle',
      kind: 'better',
      time: 'O(m + n)',
      space: 'O(1)',
      blurb:
        'The merged array is never needed, only its middle. Run the same two-pointer merge but keep just the last two values taken, and stop once the walk reaches the middle position. Memory drops to two numbers, but time is still linear, short of the logarithmic target.',
      code: {
        cpp: {
          lines: [
            'double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {',
            '    int m = nums1.size(), n = nums2.size(), t = m + n;',
            '    int i = 0, j = 0, prev = 0, cur = 0;',
            '    for (int step = 0; step <= t / 2; ++step) {',
            '        prev = cur;',
            '        if (j == n || (i < m && nums1[i] <= nums2[j])) cur = nums1[i++];',
            '        else cur = nums2[j++];',
            '    }',
            '    return t % 2 ? cur : (prev + cur) / 2.0;',
            '}',
          ],
        },
        js: {
          lines: [
            'function findMedianSortedArrays(nums1, nums2) {',
            '  const m = nums1.length, n = nums2.length, t = m + n;',
            '  let i = 0, j = 0, prev = 0, cur = 0;',
            '  for (let step = 0; step <= Math.floor(t / 2); step++) {',
            '    prev = cur;',
            '    if (j === n || (i < m && nums1[i] <= nums2[j])) cur = nums1[i++];',
            '    else cur = nums2[j++];',
            '  }',
            '  return t % 2 ? cur : (prev + cur) / 2;',
            '}',
          ],
        },
      },

      run([nums1, nums2]: [number[], number[]], c) {
        const m = nums1.length
        const n = nums2.length
        const t = m + n
        let i = 0
        let j = 0
        let prev = 0
        let cur = 0
        for (let step = 0; step <= Math.floor(t / 2); step++) {
          c.ops++
          prev = cur
          if (j === n || (i < m && nums1[i] <= nums2[j])) cur = nums1[i++]
          else cur = nums2[j++]
        }
        return t % 2 ? cur : (prev + cur) / 2
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'partition-binary-search',
      label: 'Binary search for the split point in the shorter array',
      kind: 'optimal',
      time: 'O(log(min(m, n)))',
      space: 'O(1)',
      blurb:
        'The median splits all the values into a left half and a right half of equal size, with everything on the left no bigger than everything on the right. Pick how many values the left half takes from the shorter array, `i`; the other array then has to supply `half - i`. The split is right when the last value taken from each array is no bigger than the first value left behind in the other one. If the shorter array gave too many, move `i` left; if too few, move it right. That is a binary search over at most `min(m, n) + 1` positions. Searching the shorter array keeps the other index in range, and treating a missing neighbour as minus or plus infinity handles the edges.',
      code: {
        cpp: {
          lines: [
            'double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {',
            '    if (nums1.size() > nums2.size()) return findMedianSortedArrays(nums2, nums1);',
            '    int m = nums1.size(), n = nums2.size();',
            '    int half = (m + n + 1) / 2, lo = 0, hi = m;',
            '    while (lo <= hi) {',
            '        int i = (lo + hi) / 2, j = half - i;',
            '        int aLeft = i == 0 ? INT_MIN : nums1[i - 1];',
            '        int aRight = i == m ? INT_MAX : nums1[i];',
            '        int bLeft = j == 0 ? INT_MIN : nums2[j - 1];',
            '        int bRight = j == n ? INT_MAX : nums2[j];',
            '        if (aLeft <= bRight && bLeft <= aRight) {',
            '            int leftMax = max(aLeft, bLeft);',
            '            if ((m + n) % 2) return leftMax;',
            '            return (leftMax + (double)min(aRight, bRight)) / 2.0;',
            '        }',
            '        if (aLeft > bRight) hi = i - 1;',
            '        else lo = i + 1;',
            '    }',
            '    return 0;',
            '}',
          ],
        },
        js: {
          lines: [
            'function findMedianSortedArrays(nums1, nums2) {',
            '  if (nums1.length > nums2.length) return findMedianSortedArrays(nums2, nums1);',
            '  const m = nums1.length, n = nums2.length;',
            '  const half = Math.floor((m + n + 1) / 2);',
            '  let lo = 0, hi = m;',
            '  while (lo <= hi) {',
            '    const i = (lo + hi) >> 1;  // taken from nums1',
            '    const j = half - i;        // taken from nums2',
            '    const aLeft = i === 0 ? -Infinity : nums1[i - 1];',
            '    const aRight = i === m ? Infinity : nums1[i];',
            '    const bLeft = j === 0 ? -Infinity : nums2[j - 1];',
            '    const bRight = j === n ? Infinity : nums2[j];',
            '    if (aLeft <= bRight && bLeft <= aRight) {',
            '      const leftMax = Math.max(aLeft, bLeft);',
            '      if ((m + n) % 2) return leftMax;',
            '      return (leftMax + Math.min(aRight, bRight)) / 2;',
            '    }',
            '    if (aLeft > bRight) hi = i - 1;',
            '    else lo = i + 1;',
            '  }',
            '  return 0;',
            '}',
          ],
        },
      },

      run([a, b]: [number[], number[]], c) {
        if (a.length > b.length) [a, b] = [b, a]
        const m = a.length
        const n = b.length
        const half = Math.floor((m + n + 1) / 2)
        let lo = 0
        let hi = m
        while (lo <= hi) {
          c.ops++
          const i = (lo + hi) >> 1
          const j = half - i
          const aLeft = i === 0 ? -Infinity : a[i - 1]
          const aRight = i === m ? Infinity : a[i]
          const bLeft = j === 0 ? -Infinity : b[j - 1]
          const bRight = j === n ? Infinity : b[j]
          if (aLeft <= bRight && bLeft <= aRight) {
            const leftMax = Math.max(aLeft, bLeft)
            if ((m + n) % 2) return leftMax
            return (leftMax + Math.min(aRight, bRight)) / 2
          }
          if (aLeft > bRight) hi = i - 1
          else lo = i + 1
        }
        return 0
      },
    },
  ],
}
