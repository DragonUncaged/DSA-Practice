import type { Problem } from '@/lib/types'

const MOVES = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
]

/** How far outside the target box the searches may wander; 2 is enough for a knight. */
const LIMIT = 302

export const minimumKnightMoves: Problem = {
  id: 'minimum-knight-moves',
  title: 'Minimum Knight Moves',
  group: 'Graph',
  pattern: 'BFS with Symmetry',
  difficulty: 'Medium',
  leetcode: 'https://leetcode.com/problems/minimum-knight-moves/',
  statement:
    'A knight starts at `[0, 0]` on a chessboard that is infinite in every direction. Each move goes two squares in one direction and one square at a right angle to it, giving eight possible moves. Return the fewest moves the knight needs to reach `[x, y]`. Every square can be reached.',
  constraints: ['-300 <= x, y <= 300', '0 <= |x| + |y| <= 300'],
  signature: {
    fn: 'minKnightMoves',
    params: [
      { name: 'x', type: 'int' },
      { name: 'y', type: 'int' },
    ],
    ret: 'int',
  },
  tests: [
    { args: [2, 1], expect: 1, note: 'one move' },
    { args: [5, 5], expect: 4 },
    { args: [0, 0], expect: 0, note: 'already there' },
    { args: [1, 1], expect: 2, note: 'a diagonal neighbour takes two moves' },
    { args: [1, 0], expect: 3, note: 'next door takes three moves' },
    { args: [-1, -2], expect: 1, note: 'negative coordinates' },
    { args: [2, 2], expect: 4, note: 'the other awkward square near the start' },
    { args: [3, 0], expect: 3 },
    { args: [-4, 7], expect: 5 },
    { args: [2, 112], expect: 56 },
    { args: [300, 0], expect: 150, note: 'the farthest along an axis' },
    { args: [-150, 150], expect: 100, note: 'the farthest along a diagonal' },
  ],
  demo: [5, 5],
  scale: (n) => [Math.min(n, 300), 0],
  starter: {
    js: `function minKnightMoves(x, y) {
  // x: number, y: number  ->  number
}
`,
    cpp: `int minKnightMoves(int x, int y) {
    // your code here
}
`,
  },

  solutions: [
    {
      id: 'plain-bfs',
      label: 'Breadth-first search over the whole board',
      kind: 'brute',
      time: 'O((|x| + |y|)^2)',
      space: 'O((|x| + |y|)^2)',
      blurb:
        'Every move costs the same, so a breadth-first search from the origin reaches each square for the first time along a shortest path. Search level by level until the target comes off the queue, keeping a visited set so no square is expanded twice. It is correct, but it spreads out in all four directions, so most of what it explores lies away from the target.',
      code: {
        cpp: {
          lines: [
            'int minKnightMoves(int x, int y) {',
            '    const int L = 302, W = 2 * L + 1;',
            '    int dx[] = {1, 2, 2, 1, -1, -2, -2, -1};',
            '    int dy[] = {2, 1, -1, -2, -2, -1, 1, 2};',
            '    vector<vector<bool>> seen(W, vector<bool>(W, false));',
            '    queue<pair<int, int>> q;',
            '    q.push({0, 0});',
            '    seen[L][L] = true;',
            '    for (int steps = 0; !q.empty(); ++steps) {',
            '        for (int size = q.size(); size > 0; --size) {',
            '            auto [cx, cy] = q.front();',
            '            q.pop();',
            '            if (cx == x && cy == y) return steps;',
            '            for (int d = 0; d < 8; ++d) {',
            '                int nx = cx + dx[d], ny = cy + dy[d];',
            '                if (abs(nx) > L || abs(ny) > L || seen[nx + L][ny + L]) continue;',
            '                seen[nx + L][ny + L] = true;',
            '                q.push({nx, ny});',
            '            }',
            '        }',
            '    }',
            '    return -1;',
            '}',
          ],
        },
        js: {
          lines: [
            'function minKnightMoves(x, y) {',
            '  const L = 302;',
            '  const moves = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];',
            '  const seen = new Set(["0,0"]);',
            '  let level = [[0, 0]];',
            '  for (let steps = 0; level.length; steps++) {',
            '    const next = [];',
            '    for (const [cx, cy] of level) {',
            '      if (cx === x && cy === y) return steps;',
            '      for (const [dx, dy] of moves) {',
            '        const nx = cx + dx, ny = cy + dy, key = nx + "," + ny;',
            '        if (Math.abs(nx) > L || Math.abs(ny) > L || seen.has(key)) continue;',
            '        seen.add(key);',
            '        next.push([nx, ny]);',
            '      }',
            '    }',
            '    level = next;',
            '  }',
            '  return -1;',
            '}',
          ],
        },
      },

      run([x, y]: [number, number], c) {
        const seen = new Set(['0,0'])
        let level: [number, number][] = [[0, 0]]
        for (let steps = 0; level.length; steps++) {
          const next: [number, number][] = []
          for (const [cx, cy] of level) {
            c.ops++
            if (cx === x && cy === y) return steps
            for (const [dx, dy] of MOVES) {
              const nx = cx + dx
              const ny = cy + dy
              const key = nx + ',' + ny
              if (Math.abs(nx) > LIMIT || Math.abs(ny) > LIMIT || seen.has(key)) continue
              seen.add(key)
              next.push([nx, ny])
            }
          }
          level = next
        }
        return -1
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'quadrant-bfs',
      label: 'Fold the target into one quadrant, then search',
      kind: 'better',
      time: 'O(|x| * |y|)',
      space: 'O(|x| * |y|)',
      blurb:
        'The board is symmetric across both axes, so `[x, y]` takes as many moves as `[|x|, |y|]`. Search toward that target only, and never step further than two squares below zero on either axis: a knight never needs more room than that to turn around near the origin, which is why squares like `[1, 1]` and `[2, 2]` still come out right. The search now covers roughly the box between the origin and the target instead of a disc around the origin.',
      code: {
        cpp: {
          lines: [
            'int minKnightMoves(int x, int y) {',
            '    x = abs(x), y = abs(y);',
            '    const int O = 2, W = 305;  // allow down to -2 on each axis',
            '    int dx[] = {1, 2, 2, 1, -1, -2, -2, -1};',
            '    int dy[] = {2, 1, -1, -2, -2, -1, 1, 2};',
            '    vector<vector<bool>> seen(W, vector<bool>(W, false));',
            '    queue<pair<int, int>> q;',
            '    q.push({0, 0});',
            '    seen[O][O] = true;',
            '    for (int steps = 0; !q.empty(); ++steps) {',
            '        for (int size = q.size(); size > 0; --size) {',
            '            auto [cx, cy] = q.front();',
            '            q.pop();',
            '            if (cx == x && cy == y) return steps;',
            '            for (int d = 0; d < 8; ++d) {',
            '                int nx = cx + dx[d], ny = cy + dy[d];',
            '                if (nx < -O || ny < -O || nx > x + O || ny > y + O) continue;',
            '                if (seen[nx + O][ny + O]) continue;',
            '                seen[nx + O][ny + O] = true;',
            '                q.push({nx, ny});',
            '            }',
            '        }',
            '    }',
            '    return -1;',
            '}',
          ],
        },
        js: {
          lines: [
            'function minKnightMoves(x, y) {',
            '  x = Math.abs(x);',
            '  y = Math.abs(y);',
            '  const moves = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];',
            '  const seen = new Set(["0,0"]);',
            '  let level = [[0, 0]];',
            '  for (let steps = 0; level.length; steps++) {',
            '    const next = [];',
            '    for (const [cx, cy] of level) {',
            '      if (cx === x && cy === y) return steps;',
            '      for (const [dx, dy] of moves) {',
            '        const nx = cx + dx, ny = cy + dy, key = nx + "," + ny;',
            '        if (nx < -2 || ny < -2 || nx > x + 2 || ny > y + 2 || seen.has(key)) continue;',
            '        seen.add(key);',
            '        next.push([nx, ny]);',
            '      }',
            '    }',
            '    level = next;',
            '  }',
            '  return -1;',
            '}',
          ],
        },
      },

      run([x0, y0]: [number, number], c) {
        const x = Math.abs(x0)
        const y = Math.abs(y0)
        const seen = new Set(['0,0'])
        let level: [number, number][] = [[0, 0]]
        for (let steps = 0; level.length; steps++) {
          const next: [number, number][] = []
          for (const [cx, cy] of level) {
            c.ops++
            if (cx === x && cy === y) return steps
            for (const [dx, dy] of MOVES) {
              const nx = cx + dx
              const ny = cy + dy
              const key = nx + ',' + ny
              if (nx < -2 || ny < -2 || nx > x + 2 || ny > y + 2 || seen.has(key)) continue
              seen.add(key)
              next.push([nx, ny])
            }
          }
          level = next
        }
        return -1
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'memo-toward-origin',
      label: 'Work backwards from the target with memoised recursion',
      kind: 'optimal',
      time: 'O(|x| * |y|)',
      space: 'O(|x| * |y|)',
      blurb:
        'Flip the search around. From `[x, y]` in the first quadrant, the useful first moves are the two that head back toward the origin, `[x - 1, y - 2]` and `[x - 2, y - 1]`, each folded back with absolute values. Two base cases cover the start: the origin takes 0 moves, and any square with `x + y == 2` takes 2 (that is `[2, 0]`, `[0, 2]` and `[1, 1]`). Memoise on the pair. The recursion only visits squares between the target and the origin, which is far less work than a search that fans out in every direction, and it is the version interviewers tend to hope for after the BFS.',
      code: {
        cpp: {
          lines: [
            'map<pair<int, int>, int> memo;',
            '',
            'int knightFrom(int x, int y) {',
            '    x = abs(x), y = abs(y);',
            '    if (x + y == 0) return 0;',
            '    if (x + y == 2) return 2;',
            '    auto key = make_pair(x, y);',
            '    auto it = memo.find(key);',
            '    if (it != memo.end()) return it->second;',
            '    int best = 1 + min(knightFrom(x - 1, y - 2), knightFrom(x - 2, y - 1));',
            '    return memo[key] = best;',
            '}',
            '',
            'int minKnightMoves(int x, int y) {',
            '    return knightFrom(x, y);',
            '}',
          ],
        },
        js: {
          lines: [
            'function minKnightMoves(x, y) {',
            '  const memo = new Map();',
            '  const go = (x, y) => {',
            '    x = Math.abs(x);',
            '    y = Math.abs(y);',
            '    if (x + y === 0) return 0;',
            '    if (x + y === 2) return 2;',
            '    const key = x + "," + y;',
            '    if (memo.has(key)) return memo.get(key);',
            '    const best = 1 + Math.min(go(x - 1, y - 2), go(x - 2, y - 1));',
            '    memo.set(key, best);',
            '    return best;',
            '  };',
            '  return go(x, y);',
            '}',
          ],
        },
      },

      run([x0, y0]: [number, number], c) {
        const memo = new Map<string, number>()
        const go = (x: number, y: number): number => {
          c.ops++
          x = Math.abs(x)
          y = Math.abs(y)
          if (x + y === 0) return 0
          if (x + y === 2) return 2
          const key = x + ',' + y
          const known = memo.get(key)
          if (known !== undefined) return known
          const best = 1 + Math.min(go(x - 1, y - 2), go(x - 2, y - 1))
          memo.set(key, best)
          return best
        }
        return go(x0, y0)
      },
    },
  ],
}
