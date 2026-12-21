import type { Problem } from '@/lib/types'

const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]

export const rottingOranges: Problem = {
  id: 'rotting-oranges',
  title: 'Rotting Oranges',
  group: 'Graph',
  pattern: 'Multi-source BFS',
  difficulty: 'Medium',
  leetcode: 'https://leetcode.com/problems/rotting-oranges/',
  statement:
    'In the grid, `0` is an empty cell, `1` is a fresh orange and `2` is a rotten orange. Every minute, each fresh orange next to a rotten one (up, down, left or right) turns rotten. Return the number of minutes until no fresh orange is left, or `-1` if some fresh orange can never be reached.',
  constraints: ['1 <= m, n <= 10', 'grid[i][j] is 0, 1 or 2'],
  signature: { fn: 'orangesRotting', params: [{ name: 'grid', type: 'int[][]' }], ret: 'int' },
  tests: [
    {
      args: [
        [
          [2, 1, 1],
          [1, 1, 0],
          [0, 1, 1],
        ],
      ],
      expect: 4,
    },
    {
      args: [
        [
          [2, 1, 1],
          [0, 1, 1],
          [1, 0, 1],
        ],
      ],
      expect: -1,
      note: 'the bottom-left orange is cut off',
    },
    { args: [[[0, 2]]], expect: 0, note: 'nothing fresh to begin with' },
    { args: [[[0]]], expect: 0, note: 'an empty grid' },
    { args: [[[1]]], expect: -1, note: 'fresh with no rotten orange anywhere' },
    { args: [[[2]]], expect: 0 },
    {
      args: [
        [
          [2, 2],
          [1, 1],
          [0, 0],
          [2, 0],
        ],
      ],
      expect: 1,
      note: 'several rotten oranges spread at the same time',
    },
    {
      args: [
        [
          [1, 1, 1],
          [1, 2, 1],
          [1, 1, 1],
        ],
      ],
      expect: 2,
      note: 'spreading outward from the centre',
    },
    { args: [[[2, 1, 1, 1, 1]]], expect: 4, note: 'a single row' },
    { args: [[[2, 0, 1]]], expect: -1, note: 'an empty cell blocks the spread' },
    { args: [[[1, 2, 1, 1, 2, 1, 1]]], expect: 2, note: 'two sources meet in the middle' },
  ],
  demo: [
    [
      [2, 1, 1],
      [1, 1, 0],
      [0, 1, 1],
    ],
  ],
  scale: (n) => [[[2, ...Array(n - 1).fill(1)]]],
  starter: {
    js: `function orangesRotting(grid) {
  // grid: number[][]  ->  number
}
`,
    cpp: `int orangesRotting(vector<vector<int>>& grid) {
    // your code here
}
`,
  },

  solutions: [
    {
      id: 'simulate-minutes',
      label: 'Simulate minute by minute, rescanning the grid',
      kind: 'brute',
      time: 'O((m * n)^2)',
      space: 'O(m * n)',
      blurb:
        'Each minute, scan the whole grid for fresh oranges that touch a rotten one, then turn them all at once (collecting them first, so an orange rotted this minute does not spread in the same minute). Stop when a minute changes nothing. It is a faithful simulation, but the spread can last up to m * n minutes and every minute rescans every cell, including the ones that finished long ago.',
      code: {
        cpp: {
          lines: [
            'int orangesRotting(vector<vector<int>>& grid) {',
            '    int m = grid.size(), n = grid[0].size(), minutes = 0;',
            '    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};',
            '    while (true) {',
            '        vector<pair<int, int>> turning;',
            '        for (int r = 0; r < m; ++r)',
            '            for (int c = 0; c < n; ++c) {',
            '                if (grid[r][c] != 1) continue;',
            '                for (int d = 0; d < 4; ++d) {',
            '                    int nr = r + dr[d], nc = c + dc[d];',
            '                    if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] == 2) {',
            '                        turning.push_back({r, c});',
            '                        break;',
            '                    }',
            '                }',
            '            }',
            '        if (turning.empty()) break;',
            '        for (auto [r, c] : turning) grid[r][c] = 2;',
            '        minutes++;',
            '    }',
            '    for (auto& row : grid)',
            '        for (int x : row) if (x == 1) return -1;',
            '    return minutes;',
            '}',
          ],
        },
        js: {
          lines: [
            'function orangesRotting(grid) {',
            '  const m = grid.length, n = grid[0].length;',
            '  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];',
            '  let minutes = 0;',
            '  while (true) {',
            '    const turning = [];',
            '    for (let r = 0; r < m; r++) {',
            '      for (let c = 0; c < n; c++) {',
            '        if (grid[r][c] !== 1) continue;',
            '        const touches = dirs.some(([dr, dc]) => grid[r + dr]?.[c + dc] === 2);',
            '        if (touches) turning.push([r, c]);',
            '      }',
            '    }',
            '    if (!turning.length) break;',
            '    for (const [r, c] of turning) grid[r][c] = 2;',
            '    minutes++;',
            '  }',
            '  return grid.some((row) => row.includes(1)) ? -1 : minutes;',
            '}',
          ],
        },
      },

      run([grid]: [number[][]], c) {
        const m = grid.length
        const n = grid[0].length
        let minutes = 0
        for (;;) {
          const turning: [number, number][] = []
          for (let r = 0; r < m; r++) {
            for (let col = 0; col < n; col++) {
              c.ops++
              if (grid[r][col] !== 1) continue
              const touches = DIRS.some(([dr, dc]) => grid[r + dr]?.[col + dc] === 2)
              if (touches) turning.push([r, col])
            }
          }
          if (!turning.length) break
          for (const [r, col] of turning) grid[r][col] = 2
          minutes++
        }
        return grid.some((row) => row.includes(1)) ? -1 : minutes
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'multi-source-bfs',
      label: 'Breadth-first search from every rotten orange at once',
      kind: 'optimal',
      time: 'O(m * n)',
      space: 'O(m * n)',
      blurb:
        'Put every rotten orange in the queue before the search starts, so they all spread together, and count the fresh ones. Each BFS level is one minute: every orange in the current level rots its fresh neighbours, which form the next level. Each cell is visited once. When the queue runs out, any fresh orange still counted was never reachable, so the answer is `-1`. Starting from all sources at once is what makes the level number equal the time; running a separate search from each rotten orange would give the wrong minutes and repeat work.',
      code: {
        cpp: {
          lines: [
            'int orangesRotting(vector<vector<int>>& grid) {',
            '    int m = grid.size(), n = grid[0].size(), fresh = 0, minutes = 0;',
            '    queue<pair<int, int>> q;',
            '    for (int r = 0; r < m; ++r)',
            '        for (int c = 0; c < n; ++c) {',
            '            if (grid[r][c] == 2) q.push({r, c});',
            '            else if (grid[r][c] == 1) fresh++;',
            '        }',
            '    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};',
            '    while (!q.empty() && fresh > 0) {',
            '        for (int size = q.size(); size > 0; --size) {',
            '            auto [r, c] = q.front();',
            '            q.pop();',
            '            for (int d = 0; d < 4; ++d) {',
            '                int nr = r + dr[d], nc = c + dc[d];',
            '                if (nr < 0 || nr >= m || nc < 0 || nc >= n || grid[nr][nc] != 1) continue;',
            '                grid[nr][nc] = 2;',
            '                fresh--;',
            '                q.push({nr, nc});',
            '            }',
            '        }',
            '        minutes++;',
            '    }',
            '    return fresh == 0 ? minutes : -1;',
            '}',
          ],
        },
        js: {
          lines: [
            'function orangesRotting(grid) {',
            '  const m = grid.length, n = grid[0].length;',
            '  let queue = [], fresh = 0;',
            '  for (let r = 0; r < m; r++) {',
            '    for (let c = 0; c < n; c++) {',
            '      if (grid[r][c] === 2) queue.push([r, c]);',
            '      else if (grid[r][c] === 1) fresh++;',
            '    }',
            '  }',
            '  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];',
            '  let minutes = 0;',
            '  while (queue.length && fresh > 0) {',
            '    const next = [];',
            '    for (const [r, c] of queue) {',
            '      for (const [dr, dc] of dirs) {',
            '        const nr = r + dr, nc = c + dc;',
            '        if (grid[nr]?.[nc] !== 1) continue;',
            '        grid[nr][nc] = 2;',
            '        fresh--;',
            '        next.push([nr, nc]);',
            '      }',
            '    }',
            '    queue = next;',
            '    minutes++;',
            '  }',
            '  return fresh === 0 ? minutes : -1;',
            '}',
          ],
        },
      },

      run([grid]: [number[][]], c) {
        const m = grid.length
        const n = grid[0].length
        let queue: [number, number][] = []
        let fresh = 0
        for (let r = 0; r < m; r++) {
          for (let col = 0; col < n; col++) {
            c.ops++
            if (grid[r][col] === 2) queue.push([r, col])
            else if (grid[r][col] === 1) fresh++
          }
        }
        let minutes = 0
        while (queue.length && fresh > 0) {
          const next: [number, number][] = []
          for (const [r, col] of queue) {
            for (const [dr, dc] of DIRS) {
              c.ops++
              const nr = r + dr
              const nc = col + dc
              if (grid[nr]?.[nc] !== 1) continue
              grid[nr][nc] = 2
              fresh--
              next.push([nr, nc])
            }
          }
          queue = next
          minutes++
        }
        return fresh === 0 ? minutes : -1
      },
    },
  ],
}
