import type { Problem } from '@/lib/types'

/** Every working interval, flattened out of the per-employee rows. */
const intervalsOf = (schedule: number[][]) => {
  const all: [number, number][] = []
  for (const row of schedule) for (let i = 0; i < row.length; i += 2) all.push([row[i], row[i + 1]])
  return all
}

export const employeeFreeTime: Problem = {
  id: 'employee-free-time',
  title: 'Employee Free Time',
  group: 'Interval',
  pattern: 'K-way Merge',
  difficulty: 'Hard',
  leetcode: 'https://leetcode.com/problems/employee-free-time/',
  statement:
    "Each row of `schedule` is one employee's working hours, written flat as `[start1, end1, start2, end2, ...]` (the same layout LintCode uses for this problem). Within a row the intervals are sorted and do not overlap. Return the intervals of time when every employee is free, as `[start, end]` pairs in increasing order. Only count finite gaps with positive length: the time before everyone's first interval and after everyone's last one does not count, and two intervals that touch leave no gap.",
  constraints: [
    '1 <= schedule.length <= 50',
    '1 <= intervals per employee <= 50',
    '0 <= start < end <= 10^8',
  ],
  signature: {
    fn: 'employeeFreeTime',
    params: [{ name: 'schedule', type: 'int[][]' }],
    ret: 'int[][]',
  },
  tests: [
    { args: [[[1, 2, 5, 6], [1, 3], [4, 10]]], expect: [[3, 4]] },
    { args: [[[1, 3, 6, 7], [2, 4], [2, 5, 9, 12]]], expect: [[5, 6], [7, 9]] },
    { args: [[[1, 2, 3, 4]]], expect: [[2, 3]], note: 'one employee' },
    { args: [[[1, 2], [2, 3]]], expect: [], note: 'intervals that touch leave no gap' },
    { args: [[[1, 10], [2, 3, 4, 5]]], expect: [], note: 'one long interval covers the rest' },
    { args: [[[1, 2], [5, 6]]], expect: [[2, 5]] },
    { args: [[[5, 6], [1, 2]]], expect: [[2, 5]], note: 'employees are not in any order' },
    {
      args: [[[1, 3, 6, 7, 10, 11], [2, 4, 8, 9]]],
      expect: [
        [4, 6],
        [7, 8],
        [9, 10],
      ],
      note: 'gaps between every pair of busy spans',
    },
    { args: [[[0, 100000000]]], expect: [], note: 'the widest interval allowed' },
    {
      args: [Array.from({ length: 50 }, (_, e) => Array.from({ length: 100 }, (_, k) => 1000 * Math.floor(k / 2) + e * 2 + (k % 2) * 2))],
      expect: Array.from({ length: 49 }, (_, k) => [1000 * k + 100, 1000 * (k + 1)]),
      note: 'the largest input: 50 employees with 50 intervals each',
    },
  ],
  demo: [[[1, 3, 6, 7], [2, 4], [2, 5, 9, 12]]],
  scale: (n) => [Array.from({ length: n }, (_, e) => [4 * e, 4 * e + 1, 4 * n + 4 * e, 4 * n + 4 * e + 1])],
  starter: {
    js: `function employeeFreeTime(schedule) {
  // schedule: number[][], each row [start1, end1, start2, end2, ...]
  //   ->  number[][], the common free intervals as [start, end]
}
`,
    cpp: `vector<vector<int>> employeeFreeTime(vector<vector<int>>& schedule) {
    // each row is [start1, end1, start2, end2, ...]
    // return the common free intervals as {start, end}
}
`,
  },

  solutions: [
    {
      id: 'sort-and-sweep',
      label: 'Pool every interval, sort by start, sweep for gaps',
      kind: 'better',
      time: 'O(N log N)',
      space: 'O(N)',
      blurb:
        'Who an interval belongs to does not matter, only whether someone is busy. Put all N intervals in one list and sort it by start time, then sweep while tracking the latest end seen so far. An interval that starts after that end leaves a gap that nobody is working in, so record `[end, start]`. Then push the end forward. This is the merge-intervals pattern, and it is what most candidates write first.',
      code: {
        cpp: {
          lines: [
            'vector<vector<int>> employeeFreeTime(vector<vector<int>>& schedule) {',
            '    vector<pair<int, int>> all;',
            '    for (auto& row : schedule)',
            '        for (size_t i = 0; i + 1 < row.size(); i += 2) all.push_back({row[i], row[i + 1]});',
            '    sort(all.begin(), all.end());',
            '    vector<vector<int>> free;',
            '    int end = all[0].second;',
            '    for (auto [s, e] : all) {',
            '        if (s > end) free.push_back({end, s});',
            '        end = max(end, e);',
            '    }',
            '    return free;',
            '}',
          ],
        },
        js: {
          lines: [
            'function employeeFreeTime(schedule) {',
            '  const all = [];',
            '  for (const row of schedule) {',
            '    for (let i = 0; i < row.length; i += 2) all.push([row[i], row[i + 1]]);',
            '  }',
            '  all.sort((a, b) => a[0] - b[0]);',
            '  const free = [];',
            '  let end = all[0][1];',
            '  for (const [s, e] of all) {',
            '    if (s > end) free.push([end, s]);',
            '    end = Math.max(end, e);',
            '  }',
            '  return free;',
            '}',
          ],
        },
      },

      run([schedule]: [number[][]], c) {
        const all = intervalsOf(schedule).sort((a, b) => {
          c.ops++
          return a[0] - b[0]
        })
        const free: number[][] = []
        let end = all[0][1]
        for (const [s, e] of all) {
          c.ops++
          if (s > end) free.push([end, s])
          end = Math.max(end, e)
        }
        return free
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'heap-merge',
      label: 'Merge the k sorted schedules with a min-heap',
      kind: 'optimal',
      time: 'O(N log k)',
      space: 'O(k)',
      blurb:
        "Sorting everything throws away the fact that each employee's row is already sorted. Treat the rows as k sorted lists and merge them the way Merge k Sorted Lists does: a min-heap holds the next interval of each employee, keyed by start. Pop the earliest, compare it with the latest end so far exactly as in the sweep, then push that employee's next interval. The heap never holds more than k entries, so each step costs `log k` instead of `log N`. With k employees much fewer than N intervals, this is the answer interviewers look for.",
      code: {
        cpp: {
          lines: [
            'vector<vector<int>> employeeFreeTime(vector<vector<int>>& schedule) {',
            '    // (start, employee, position of that start in the row)',
            '    priority_queue<tuple<int, int, int>, vector<tuple<int, int, int>>, greater<>> heap;',
            '    for (int e = 0; e < (int)schedule.size(); ++e) heap.push({schedule[e][0], e, 0});',
            '    vector<vector<int>> free;',
            '    int end = get<0>(heap.top());',
            '    while (!heap.empty()) {',
            '        auto [s, e, i] = heap.top();',
            '        heap.pop();',
            '        if (s > end) free.push_back({end, s});',
            '        end = max(end, schedule[e][i + 1]);',
            '        if (i + 2 < (int)schedule[e].size()) heap.push({schedule[e][i + 2], e, i + 2});',
            '    }',
            '    return free;',
            '}',
          ],
        },
        js: {
          lines: [
            'function employeeFreeTime(schedule) {',
            '  // entries are [start, employee, position of that start in the row]',
            '  const heap = [];',
            '  const less = (a, b) => heap[a][0] < heap[b][0];',
            '  const swap = (a, b) => { [heap[a], heap[b]] = [heap[b], heap[a]]; };',
            '  const push = (item) => {',
            '    heap.push(item);',
            '    for (let i = heap.length - 1; i > 0;) {',
            '      const p = (i - 1) >> 1;',
            '      if (!less(i, p)) break;',
            '      swap(i, p);',
            '      i = p;',
            '    }',
            '  };',
            '  const pop = () => {',
            '    const top = heap[0];',
            '    const last = heap.pop();',
            '    if (heap.length) {',
            '      heap[0] = last;',
            '      for (let i = 0; ;) {',
            '        const l = 2 * i + 1, r = l + 1;',
            '        let m = i;',
            '        if (l < heap.length && less(l, m)) m = l;',
            '        if (r < heap.length && less(r, m)) m = r;',
            '        if (m === i) break;',
            '        swap(i, m);',
            '        i = m;',
            '      }',
            '    }',
            '    return top;',
            '  };',
            '',
            '  schedule.forEach((row, e) => push([row[0], e, 0]));',
            '  const free = [];',
            '  let end = heap[0][0];',
            '  while (heap.length) {',
            '    const [s, e, i] = pop();',
            '    if (s > end) free.push([end, s]);',
            '    end = Math.max(end, schedule[e][i + 1]);',
            '    if (i + 2 < schedule[e].length) push([schedule[e][i + 2], e, i + 2]);',
            '  }',
            '  return free;',
            '}',
          ],
        },
      },

      run([schedule]: [number[][]], c) {
        const heap: [number, number, number][] = []
        const less = (a: number, b: number) => heap[a][0] < heap[b][0]
        const swap = (a: number, b: number) => {
          ;[heap[a], heap[b]] = [heap[b], heap[a]]
        }
        const push = (item: [number, number, number]) => {
          heap.push(item)
          for (let i = heap.length - 1; i > 0; ) {
            c.ops++
            const p = (i - 1) >> 1
            if (!less(i, p)) break
            swap(i, p)
            i = p
          }
        }
        const pop = () => {
          const top = heap[0]
          const last = heap.pop() as [number, number, number]
          if (heap.length) {
            heap[0] = last
            for (let i = 0; ; ) {
              c.ops++
              const l = 2 * i + 1
              const r = l + 1
              let m = i
              if (l < heap.length && less(l, m)) m = l
              if (r < heap.length && less(r, m)) m = r
              if (m === i) break
              swap(i, m)
              i = m
            }
          }
          return top
        }
        schedule.forEach((row, e) => push([row[0], e, 0]))
        const free: number[][] = []
        let end = heap[0][0]
        while (heap.length) {
          c.ops++
          const [s, e, i] = pop()
          if (s > end) free.push([end, s])
          end = Math.max(end, schedule[e][i + 1])
          if (i + 2 < schedule[e].length) push([schedule[e][i + 2], e, i + 2])
        }
        return free
      },
    },
  ],
}
