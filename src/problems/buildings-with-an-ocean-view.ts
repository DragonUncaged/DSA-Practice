import type { Problem } from '@/lib/types'

export const buildingsWithAnOceanView: Problem = {
  id: 'buildings-with-an-ocean-view',
  title: 'Buildings With an Ocean View',
  group: 'Array',
  pattern: 'Scan from the Right',
  difficulty: 'Medium',
  leetcode: 'https://leetcode.com/problems/buildings-with-an-ocean-view/',
  statement:
    'A row of buildings faces the ocean, which lies past the right end of the row. `heights[i]` is the height of building `i`. A building can see the ocean when every building to its right is strictly shorter than it. Return the indices of the buildings that can see the ocean, in increasing order.',
  constraints: ['1 <= heights.length <= 10^5', '1 <= heights[i] <= 10^9'],
  signature: { fn: 'findBuildings', params: [{ name: 'heights', type: 'int[]' }], ret: 'int[]' },
  tests: [
    { args: [[4, 2, 3, 1]], expect: [0, 2, 3], note: 'building 1 is blocked by building 2' },
    { args: [[4, 3, 2, 1]], expect: [0, 1, 2, 3], note: 'falling, so every building sees the water' },
    { args: [[1, 3, 2, 4]], expect: [3], note: 'rising at the end, so only the last one' },
    { args: [[2, 2, 2, 2]], expect: [3], note: 'an equal building to the right blocks the view' },
    { args: [[7]], expect: [0], note: 'a single building' },
    { args: [[1, 2, 3, 4, 5]], expect: [4] },
    { args: [[5, 1, 5, 1]], expect: [2, 3], note: 'a tie with a building further right' },
    { args: [[3, 1, 2, 1, 3, 2]], expect: [4, 5] },
    { args: [[1000000000, 1, 999999999]], expect: [0, 2], note: 'the value limits' },
    {
      args: [Array.from({ length: 1000 }, (_, i) => 1000 - i)],
      expect: Array.from({ length: 1000 }, (_, i) => i),
      note: 'a long falling row',
    },
  ],
  demo: [[4, 2, 3, 1]],
  scale: (n) => [Array.from({ length: n }, (_, i) => n - i)],
  starter: {
    js: `function findBuildings(heights) {
  // heights: number[]  ->  number[], indices in increasing order
}
`,
    cpp: `vector<int> findBuildings(vector<int>& heights) {
    // return the indices in increasing order
}
`,
  },

  solutions: [
    {
      id: 'check-everything-to-the-right',
      label: 'For each building, check everything to its right',
      kind: 'brute',
      time: 'O(n^2)',
      space: 'O(1)',
      blurb:
        'Take each building in turn and look at every building after it; keep the index if none of them is as tall. It reads exactly like the statement, and on a falling row every check runs to the end, which is quadratic.',
      code: {
        cpp: {
          lines: [
            'vector<int> findBuildings(vector<int>& heights) {',
            '    int n = heights.size();',
            '    vector<int> out;',
            '    for (int i = 0; i < n; ++i) {',
            '        bool view = true;',
            '        for (int j = i + 1; j < n && view; ++j)',
            '            if (heights[j] >= heights[i]) view = false;',
            '        if (view) out.push_back(i);',
            '    }',
            '    return out;',
            '}',
          ],
        },
        js: {
          lines: [
            'function findBuildings(heights) {',
            '  const out = [];',
            '  for (let i = 0; i < heights.length; i++) {',
            '    let view = true;',
            '    for (let j = i + 1; j < heights.length && view; j++) {',
            '      if (heights[j] >= heights[i]) view = false;',
            '    }',
            '    if (view) out.push(i);',
            '  }',
            '  return out;',
            '}',
          ],
        },
      },

      run([heights]: [number[]], c) {
        const out: number[] = []
        for (let i = 0; i < heights.length; i++) {
          let view = true
          for (let j = i + 1; j < heights.length && view; j++) {
            c.ops++
            if (heights[j] >= heights[i]) view = false
          }
          if (view) out.push(i)
        }
        return out
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'scan-from-the-ocean',
      label: 'Walk from the ocean side, tracking the tallest building so far',
      kind: 'optimal',
      time: 'O(n)',
      space: 'O(1) besides the answer',
      blurb:
        'Start at the building closest to the ocean and walk left, remembering the tallest building passed so far. A building sees the ocean exactly when it is taller than that maximum. One pass collects the answer from right to left, and a reverse puts it in increasing order. A common follow-up moves the ocean to the left, or to both sides; the same idea works by walking from the other end, or from both ends.',
      code: {
        cpp: {
          lines: [
            'vector<int> findBuildings(vector<int>& heights) {',
            '    vector<int> out;',
            '    int tallest = 0;',
            '    for (int i = (int)heights.size() - 1; i >= 0; --i) {',
            '        if (heights[i] > tallest) {',
            '            out.push_back(i);',
            '            tallest = heights[i];',
            '        }',
            '    }',
            '    reverse(out.begin(), out.end());',
            '    return out;',
            '}',
          ],
        },
        js: {
          lines: [
            'function findBuildings(heights) {',
            '  const out = [];',
            '  let tallest = 0;',
            '  for (let i = heights.length - 1; i >= 0; i--) {',
            '    if (heights[i] > tallest) {',
            '      out.push(i);',
            '      tallest = heights[i];',
            '    }',
            '  }',
            '  return out.reverse();',
            '}',
          ],
        },
      },

      run([heights]: [number[]], c) {
        const out: number[] = []
        let tallest = 0
        for (let i = heights.length - 1; i >= 0; i--) {
          c.ops++
          if (heights[i] > tallest) {
            out.push(i)
            tallest = heights[i]
          }
        }
        return out.reverse()
      },
    },
  ],
}
