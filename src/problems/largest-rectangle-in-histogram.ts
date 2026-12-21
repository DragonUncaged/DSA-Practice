import type { Problem } from '@/lib/types'

export const largestRectangleInHistogram: Problem = {
  id: 'largest-rectangle-in-histogram',
  title: 'Largest Rectangle in Histogram',
  group: 'Stack',
  pattern: 'Monotonic Stack',
  difficulty: 'Hard',
  leetcode: 'https://leetcode.com/problems/largest-rectangle-in-histogram/',
  statement:
    'Each value in `heights` is a bar of width 1 in a histogram. Return the area of the largest rectangle that fits inside the histogram, made of one or more adjacent bars and as tall as the shortest of them.',
  constraints: ['1 <= heights.length <= 10^5', '0 <= heights[i] <= 10^4'],
  signature: {
    fn: 'largestRectangleArea',
    params: [{ name: 'heights', type: 'int[]' }],
    ret: 'int',
  },
  tests: [
    { args: [[2, 1, 5, 6, 2, 3]], expect: 10, note: 'the 5 and 6 bars, height 5' },
    { args: [[2, 4]], expect: 4 },
    { args: [[1]], expect: 1, note: 'a single bar' },
    { args: [[0]], expect: 0, note: 'a bar of height zero' },
    { args: [[2, 2, 2, 2]], expect: 8, note: 'the whole histogram' },
    { args: [[1, 2, 3, 4, 5]], expect: 9, note: 'rising: the widest bars win' },
    { args: [[5, 4, 3, 2, 1]], expect: 9, note: 'falling' },
    { args: [[6, 2, 5, 4, 5, 1, 6]], expect: 12 },
    { args: [[0, 0, 0]], expect: 0 },
    { args: [[2, 1, 2]], expect: 3, note: 'the short middle bar spans everything' },
    { args: [[4, 2, 0, 3, 2, 5]], expect: 6, note: 'a zero splits the histogram' },
    { args: [[10000, 10000]], expect: 20000, note: 'the tallest bars allowed' },
  ],
  demo: [[2, 1, 5, 6, 2, 3]],
  scale: (n) => [Array.from({ length: n }, (_, i) => (i * 13) % 29)],
  starter: {
    js: `function largestRectangleArea(heights) {
  // heights: number[]  ->  number
}
`,
    cpp: `int largestRectangleArea(vector<int>& heights) {
    // your code here
}
`,
  },

  solutions: [
    {
      id: 'every-left-edge',
      label: 'Try every left edge and widen to the right',
      kind: 'brute',
      time: 'O(n^2)',
      space: 'O(1)',
      blurb:
        'Fix a left edge, then extend the right edge one bar at a time while tracking the shortest bar in between. Each width gives a rectangle of `shortest * width`, and the best of them all is the answer. Correct, and simple to get right, but quadratic, so it is too slow for 10^5 bars.',
      code: {
        cpp: {
          lines: [
            'int largestRectangleArea(vector<int>& heights) {',
            '    int n = heights.size(), best = 0;',
            '    for (int i = 0; i < n; ++i) {',
            '        int low = INT_MAX;',
            '        for (int j = i; j < n; ++j) {',
            '            low = min(low, heights[j]);',
            '            best = max(best, low * (j - i + 1));',
            '        }',
            '    }',
            '    return best;',
            '}',
          ],
        },
        js: {
          lines: [
            'function largestRectangleArea(heights) {',
            '  const n = heights.length;',
            '  let best = 0;',
            '  for (let i = 0; i < n; i++) {',
            '    let low = Infinity;',
            '    for (let j = i; j < n; j++) {',
            '      low = Math.min(low, heights[j]);',
            '      best = Math.max(best, low * (j - i + 1));',
            '    }',
            '  }',
            '  return best;',
            '}',
          ],
        },
      },

      run([heights]: [number[]], c) {
        const n = heights.length
        let best = 0
        for (let i = 0; i < n; i++) {
          let low = Infinity
          for (let j = i; j < n; j++) {
            c.ops++
            low = Math.min(low, heights[j])
            best = Math.max(best, low * (j - i + 1))
          }
        }
        return best
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'monotonic-stack',
      label: 'Monotonic stack of rising bars',
      kind: 'optimal',
      time: 'O(n)',
      space: 'O(n)',
      blurb:
        'The best rectangle that uses a bar as its full height stretches left and right until it meets a shorter bar on each side. Keep a stack of indices whose heights only rise. When a shorter bar arrives, every taller bar on the stack has just found its right boundary, and the index now below it on the stack is its left boundary, so pop it and measure. A height-zero bar after the end flushes whatever is left. Each index is pushed and popped once, so the whole scan is linear.',
      code: {
        cpp: {
          lines: [
            'int largestRectangleArea(vector<int>& heights) {',
            '    int n = heights.size(), best = 0;',
            '    vector<int> st;  // indices, heights rising',
            '    for (int i = 0; i <= n; ++i) {',
            '        int h = (i == n) ? 0 : heights[i];',
            '        while (!st.empty() && heights[st.back()] >= h) {',
            '            int height = heights[st.back()];',
            '            st.pop_back();',
            '            int left = st.empty() ? -1 : st.back();',
            '            best = max(best, height * (i - left - 1));',
            '        }',
            '        st.push_back(i);',
            '    }',
            '    return best;',
            '}',
          ],
        },
        js: {
          lines: [
            'function largestRectangleArea(heights) {',
            '  const n = heights.length;',
            '  const stack = [];  // indices, heights rising',
            '  let best = 0;',
            '  for (let i = 0; i <= n; i++) {',
            '    const h = i === n ? 0 : heights[i];',
            '    while (stack.length && heights[stack[stack.length - 1]] >= h) {',
            '      const height = heights[stack.pop()];',
            '      const left = stack.length ? stack[stack.length - 1] : -1;',
            '      best = Math.max(best, height * (i - left - 1));',
            '    }',
            '    stack.push(i);',
            '  }',
            '  return best;',
            '}',
          ],
        },
      },

      run([heights]: [number[]], c) {
        const n = heights.length
        const stack: number[] = []
        let best = 0
        for (let i = 0; i <= n; i++) {
          c.ops++
          const h = i === n ? 0 : heights[i]
          while (stack.length && heights[stack[stack.length - 1]] >= h) {
            c.ops++
            const height = heights[stack.pop() as number]
            const left = stack.length ? stack[stack.length - 1] : -1
            best = Math.max(best, height * (i - left - 1))
          }
          stack.push(i)
        }
        return best
      },
    },
  ],
}
