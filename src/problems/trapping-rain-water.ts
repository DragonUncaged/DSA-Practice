import type { Problem } from '@/lib/types'

export const trappingRainWater: Problem = {
  id: 'trapping-rain-water',
  title: 'Trapping Rain Water',
  group: 'Array',
  pattern: 'Two Pointers',
  difficulty: 'Hard',
  leetcode: 'https://leetcode.com/problems/trapping-rain-water/',
  statement:
    'Each value in `height` is a bar of width 1 in an elevation map. After it rains, water collects between taller bars. Return the total units of water trapped.',
  constraints: ['1 <= height.length <= 2 * 10^4', '0 <= height[i] <= 10^5'],
  signature: { fn: 'trap', params: [{ name: 'height', type: 'int[]' }], ret: 'int' },
  tests: [
    { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expect: 6 },
    { args: [[4, 2, 0, 3, 2, 5]], expect: 9 },
    { args: [[1]], expect: 0, note: 'one bar holds nothing' },
    { args: [[3, 0, 3]], expect: 3, note: 'the smallest basin' },
    { args: [[1, 2, 3]], expect: 0, note: 'rising, so water runs off' },
    { args: [[3, 2, 1]], expect: 0, note: 'falling, so water runs off' },
    { args: [[5, 0, 0, 0, 5]], expect: 15, note: 'a wide basin' },
    { args: [[2, 0, 2, 0, 2]], expect: 4, note: 'two basins' },
    { args: [[0, 0, 0]], expect: 0, note: 'flat ground' },
    { args: [[5, 4, 1, 2]], expect: 1, note: 'the right wall decides the level' },
    { args: [[4, 2, 3]], expect: 1 },
    { args: [[100000, 0, 100000]], expect: 100000, note: 'the tallest bars allowed' },
  ],
  demo: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]],
  scale: (n) => [Array.from({ length: n }, (_, i) => (i * 7) % 11)],
  starter: {
    js: `function trap(height) {
  // height: number[]  ->  number
}
`,
    cpp: `int trap(vector<int>& height) {
    // your code here
}
`,
  },

  solutions: [
    {
      id: 'scan-both-sides',
      label: 'For every bar, scan left and right for the tallest wall',
      kind: 'brute',
      time: 'O(n^2)',
      space: 'O(1)',
      blurb:
        'The water above a bar is set by the shorter of the tallest bar on its left and the tallest bar on its right, minus the bar itself. Finding both by scanning outward from every bar is correct, but it rescans the same bars again and again, which is quadratic.',
      code: {
        cpp: {
          lines: [
            'int trap(vector<int>& height) {',
            '    int n = height.size(), water = 0;',
            '    for (int i = 0; i < n; ++i) {',
            '        int leftMax = 0, rightMax = 0;',
            '        for (int j = 0; j <= i; ++j) leftMax = max(leftMax, height[j]);',
            '        for (int j = i; j < n; ++j) rightMax = max(rightMax, height[j]);',
            '        water += min(leftMax, rightMax) - height[i];',
            '    }',
            '    return water;',
            '}',
          ],
        },
        js: {
          lines: [
            'function trap(height) {',
            '  const n = height.length;',
            '  let water = 0;',
            '  for (let i = 0; i < n; i++) {',
            '    let leftMax = 0, rightMax = 0;',
            '    for (let j = 0; j <= i; j++) leftMax = Math.max(leftMax, height[j]);',
            '    for (let j = i; j < n; j++) rightMax = Math.max(rightMax, height[j]);',
            '    water += Math.min(leftMax, rightMax) - height[i];',
            '  }',
            '  return water;',
            '}',
          ],
        },
      },

      run([height]: [number[]], c) {
        const n = height.length
        let water = 0
        for (let i = 0; i < n; i++) {
          let leftMax = 0
          let rightMax = 0
          for (let j = 0; j <= i; j++) {
            c.ops++
            leftMax = Math.max(leftMax, height[j])
          }
          for (let j = i; j < n; j++) {
            c.ops++
            rightMax = Math.max(rightMax, height[j])
          }
          water += Math.min(leftMax, rightMax) - height[i]
        }
        return water
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'prefix-suffix-max',
      label: 'Precompute the tallest wall on each side',
      kind: 'better',
      time: 'O(n)',
      space: 'O(n)',
      blurb:
        'The brute force keeps recomputing the same running maximums. Build them once instead: one pass from the left records the tallest bar so far at every index, and one pass from the right does the same from the other end. A third pass adds up `min(left[i], right[i]) - height[i]`. Linear time, at the cost of two extra arrays.',
      code: {
        cpp: {
          lines: [
            'int trap(vector<int>& height) {',
            '    int n = height.size(), water = 0;',
            '    vector<int> left(n), right(n);',
            '    for (int i = 0; i < n; ++i)',
            '        left[i] = max(i ? left[i - 1] : 0, height[i]);',
            '    for (int i = n - 1; i >= 0; --i)',
            '        right[i] = max(i < n - 1 ? right[i + 1] : 0, height[i]);',
            '    for (int i = 0; i < n; ++i)',
            '        water += min(left[i], right[i]) - height[i];',
            '    return water;',
            '}',
          ],
        },
        js: {
          lines: [
            'function trap(height) {',
            '  const n = height.length;',
            '  const left = new Array(n), right = new Array(n);',
            '  for (let i = 0; i < n; i++) {',
            '    left[i] = Math.max(i ? left[i - 1] : 0, height[i]);',
            '  }',
            '  for (let i = n - 1; i >= 0; i--) {',
            '    right[i] = Math.max(i < n - 1 ? right[i + 1] : 0, height[i]);',
            '  }',
            '  let water = 0;',
            '  for (let i = 0; i < n; i++) water += Math.min(left[i], right[i]) - height[i];',
            '  return water;',
            '}',
          ],
        },
      },

      run([height]: [number[]], c) {
        const n = height.length
        const left = new Array<number>(n)
        const right = new Array<number>(n)
        for (let i = 0; i < n; i++) {
          c.ops++
          left[i] = Math.max(i ? left[i - 1] : 0, height[i])
        }
        for (let i = n - 1; i >= 0; i--) {
          c.ops++
          right[i] = Math.max(i < n - 1 ? right[i + 1] : 0, height[i])
        }
        let water = 0
        for (let i = 0; i < n; i++) {
          c.ops++
          water += Math.min(left[i], right[i]) - height[i]
        }
        return water
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'two-pointers',
      label: 'Two pointers that move in from the shorter side',
      kind: 'optimal',
      time: 'O(n)',
      space: 'O(1)',
      blurb:
        'Start a pointer at each end and keep the tallest bar seen from each side. Whichever side is currently shorter is the one whose water level is settled: if the left bar is lower than the right bar, there is a wall on the right at least that tall, so the water over the left bar depends only on `leftMax`. Add it, step that pointer inward, and repeat until the pointers meet. Same answer as the prefix arrays, with two numbers in place of two arrays.',
      code: {
        cpp: {
          lines: [
            'int trap(vector<int>& height) {',
            '    int l = 0, r = (int)height.size() - 1;',
            '    int leftMax = 0, rightMax = 0, water = 0;',
            '    while (l < r) {',
            '        if (height[l] < height[r]) {',
            '            leftMax = max(leftMax, height[l]);',
            '            water += leftMax - height[l++];',
            '        } else {',
            '            rightMax = max(rightMax, height[r]);',
            '            water += rightMax - height[r--];',
            '        }',
            '    }',
            '    return water;',
            '}',
          ],
        },
        js: {
          lines: [
            'function trap(height) {',
            '  let l = 0, r = height.length - 1;',
            '  let leftMax = 0, rightMax = 0, water = 0;',
            '  while (l < r) {',
            '    if (height[l] < height[r]) {',
            '      leftMax = Math.max(leftMax, height[l]);',
            '      water += leftMax - height[l];',
            '      l++;',
            '    } else {',
            '      rightMax = Math.max(rightMax, height[r]);',
            '      water += rightMax - height[r];',
            '      r--;',
            '    }',
            '  }',
            '  return water;',
            '}',
          ],
        },
      },

      run([height]: [number[]], c) {
        let l = 0
        let r = height.length - 1
        let leftMax = 0
        let rightMax = 0
        let water = 0
        while (l < r) {
          c.ops++
          if (height[l] < height[r]) {
            leftMax = Math.max(leftMax, height[l])
            water += leftMax - height[l]
            l++
          } else {
            rightMax = Math.max(rightMax, height[r])
            water += rightMax - height[r]
            r--
          }
        }
        return water
      },
    },
  ],
}
