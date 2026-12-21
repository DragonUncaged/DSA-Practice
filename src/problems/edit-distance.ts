import type { Problem } from '@/lib/types'

export const editDistance: Problem = {
  id: 'edit-distance',
  title: 'Edit Distance',
  group: 'Dynamic Programming',
  pattern: '2D DP',
  difficulty: 'Medium',
  leetcode: 'https://leetcode.com/problems/edit-distance/',
  statement:
    'Return the minimum number of operations that turn `word1` into `word2`, where one operation inserts a character, deletes a character or replaces a character.',
  constraints: [
    '0 <= word1.length, word2.length <= 500',
    'word1 and word2 are lowercase English letters',
  ],
  signature: {
    fn: 'minDistance',
    params: [
      { name: 'word1', type: 'string' },
      { name: 'word2', type: 'string' },
    ],
    ret: 'int',
  },
  tests: [
    { args: ['horse', 'ros'], expect: 3, note: 'replace h, delete r, delete e' },
    { args: ['intention', 'execution'], expect: 5 },
    { args: ['', ''], expect: 0, note: 'both empty' },
    { args: ['', 'abc'], expect: 3, note: 'insert everything' },
    { args: ['abc', ''], expect: 3, note: 'delete everything' },
    { args: ['a', 'a'], expect: 0 },
    { args: ['a', 'b'], expect: 1, note: 'one replacement' },
    { args: ['kitten', 'sitting'], expect: 3 },
    { args: ['sunday', 'saturday'], expect: 3 },
    { args: ['ab', 'ba'], expect: 2, note: 'there is no swap operation' },
    { args: ['abcdef', 'azced'], expect: 3 },
    { args: ['a'.repeat(500), 'b'.repeat(500)], expect: 500, note: 'the longest inputs' },
  ],
  demo: ['horse', 'ros'],
  scale: (n) => [
    Array.from({ length: n }, (_, i) => 'abc'[i % 3]).join(''),
    Array.from({ length: n }, (_, i) => 'acb'[i % 3]).join(''),
  ],
  starter: {
    js: `function minDistance(word1, word2) {
  // word1: string, word2: string  ->  number
}
`,
    cpp: `int minDistance(string word1, string word2) {
    // your code here
}
`,
  },

  solutions: [
    {
      id: 'plain-recursion',
      label: 'Try all three operations recursively',
      kind: 'brute',
      time: 'O(3^(m + n))',
      space: 'O(m + n)',
      blurb:
        'Compare the strings from the end. If the last characters match, they cost nothing and both drop off. Otherwise try each operation (insert, delete, replace), recurse on what is left, and keep the cheapest plus one. That recurrence is the whole idea, but without memory it solves the same pairs of prefixes again and again and grows exponentially. This reference refuses long inputs.',
      code: {
        cpp: {
          lines: [
            'int go(const string& a, const string& b, int i, int j) {',
            '    if (i == 0) return j;',
            '    if (j == 0) return i;',
            '    if (a[i - 1] == b[j - 1]) return go(a, b, i - 1, j - 1);',
            '    return 1 + min({go(a, b, i - 1, j - 1),   // replace',
            '                    go(a, b, i - 1, j),       // delete',
            '                    go(a, b, i, j - 1)});     // insert',
            '}',
            '',
            'int minDistance(string word1, string word2) {',
            '    return go(word1, word2, word1.size(), word2.size());',
            '}',
          ],
        },
        js: {
          lines: [
            'function minDistance(word1, word2) {',
            '  const go = (i, j) => {',
            '    if (i === 0) return j;',
            '    if (j === 0) return i;',
            '    if (word1[i - 1] === word2[j - 1]) return go(i - 1, j - 1);',
            '    return 1 + Math.min(',
            '      go(i - 1, j - 1),  // replace',
            '      go(i - 1, j),      // delete',
            '      go(i, j - 1),      // insert',
            '    );',
            '  };',
            '  return go(word1.length, word2.length);',
            '}',
          ],
        },
      },

      run([word1, word2]: [string, string], c) {
        if (word1.length + word2.length > 16) throw new Error('too slow')
        const go = (i: number, j: number): number => {
          c.ops++
          if (i === 0) return j
          if (j === 0) return i
          if (word1[i - 1] === word2[j - 1]) return go(i - 1, j - 1)
          return 1 + Math.min(go(i - 1, j - 1), go(i - 1, j), go(i, j - 1))
        }
        return go(word1.length, word2.length)
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'table',
      label: 'Fill a table of prefix distances',
      kind: 'better',
      time: 'O(m * n)',
      space: 'O(m * n)',
      blurb:
        'There are only `(m + 1) * (n + 1)` distinct calls in the recursion, one per pair of prefix lengths, so fill them in a table instead. `dp[i][j]` is the distance between the first `i` characters of `word1` and the first `j` of `word2`. The first row and column are pure inserts or deletes. Every other cell copies its diagonal when the characters match, and otherwise is one more than the smallest of the diagonal (replace), the cell above (delete) and the cell to the left (insert).',
      code: {
        cpp: {
          lines: [
            'int minDistance(string word1, string word2) {',
            '    int m = word1.size(), n = word2.size();',
            '    vector<vector<int>> dp(m + 1, vector<int>(n + 1));',
            '    for (int i = 0; i <= m; ++i) dp[i][0] = i;',
            '    for (int j = 0; j <= n; ++j) dp[0][j] = j;',
            '    for (int i = 1; i <= m; ++i)',
            '        for (int j = 1; j <= n; ++j)',
            '            dp[i][j] = word1[i - 1] == word2[j - 1]',
            '                ? dp[i - 1][j - 1]',
            '                : 1 + min({dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]});',
            '    return dp[m][n];',
            '}',
          ],
        },
        js: {
          lines: [
            'function minDistance(word1, word2) {',
            '  const m = word1.length, n = word2.length;',
            '  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));',
            '  for (let i = 0; i <= m; i++) dp[i][0] = i;',
            '  for (let j = 0; j <= n; j++) dp[0][j] = j;',
            '  for (let i = 1; i <= m; i++) {',
            '    for (let j = 1; j <= n; j++) {',
            '      dp[i][j] = word1[i - 1] === word2[j - 1]',
            '        ? dp[i - 1][j - 1]',
            '        : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);',
            '    }',
            '  }',
            '  return dp[m][n];',
            '}',
          ],
        },
      },

      run([word1, word2]: [string, string], c) {
        const m = word1.length
        const n = word2.length
        const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0))
        for (let i = 0; i <= m; i++) dp[i][0] = i
        for (let j = 0; j <= n; j++) dp[0][j] = j
        for (let i = 1; i <= m; i++) {
          for (let j = 1; j <= n; j++) {
            c.ops++
            dp[i][j] =
              word1[i - 1] === word2[j - 1]
                ? dp[i - 1][j - 1]
                : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])
          }
        }
        return dp[m][n]
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'two-rows',
      label: 'Keep only the previous row',
      kind: 'optimal',
      time: 'O(m * n)',
      space: 'O(n)',
      blurb:
        'Each cell reads only from the row above and the cell to its left, so the full table is never needed. Keep the previous row and build the current one beside it, then swap. The time is the same, and memory drops from the whole grid to two rows the length of `word2`, which is the version interviewers usually ask for once the table is on the board.',
      code: {
        cpp: {
          lines: [
            'int minDistance(string word1, string word2) {',
            '    int m = word1.size(), n = word2.size();',
            '    vector<int> prev(n + 1), cur(n + 1);',
            '    for (int j = 0; j <= n; ++j) prev[j] = j;',
            '    for (int i = 1; i <= m; ++i) {',
            '        cur[0] = i;',
            '        for (int j = 1; j <= n; ++j)',
            '            cur[j] = word1[i - 1] == word2[j - 1]',
            '                ? prev[j - 1]',
            '                : 1 + min({prev[j - 1], prev[j], cur[j - 1]});',
            '        swap(prev, cur);',
            '    }',
            '    return prev[n];',
            '}',
          ],
        },
        js: {
          lines: [
            'function minDistance(word1, word2) {',
            '  const m = word1.length, n = word2.length;',
            '  let prev = Array.from({ length: n + 1 }, (_, j) => j);',
            '  for (let i = 1; i <= m; i++) {',
            '    const cur = [i];',
            '    for (let j = 1; j <= n; j++) {',
            '      cur[j] = word1[i - 1] === word2[j - 1]',
            '        ? prev[j - 1]',
            '        : 1 + Math.min(prev[j - 1], prev[j], cur[j - 1]);',
            '    }',
            '    prev = cur;',
            '  }',
            '  return prev[n];',
            '}',
          ],
        },
      },

      run([word1, word2]: [string, string], c) {
        const m = word1.length
        const n = word2.length
        let prev = Array.from({ length: n + 1 }, (_, j) => j)
        for (let i = 1; i <= m; i++) {
          const cur = [i]
          for (let j = 1; j <= n; j++) {
            c.ops++
            cur[j] =
              word1[i - 1] === word2[j - 1]
                ? prev[j - 1]
                : 1 + Math.min(prev[j - 1], prev[j], cur[j - 1])
          }
          prev = cur
        }
        return prev[n]
      },
    },
  ],
}
