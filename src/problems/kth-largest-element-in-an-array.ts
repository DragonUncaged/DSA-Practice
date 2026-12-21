import type { Problem } from '@/lib/types'

export const kthLargestElementInAnArray: Problem = {
  id: 'kth-largest-element-in-an-array',
  title: 'Kth Largest Element in an Array',
  group: 'Heap',
  pattern: 'Min-Heap of Size k',
  difficulty: 'Medium',
  leetcode: 'https://leetcode.com/problems/kth-largest-element-in-an-array/',
  statement:
    'Return the `k`th largest element of `nums`. This is the `k`th largest in sorted order, not the `k`th distinct value, so duplicates count. Can you do it without sorting the whole array?',
  constraints: ['1 <= k <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
  signature: {
    fn: 'findKthLargest',
    params: [
      { name: 'nums', type: 'int[]' },
      { name: 'k', type: 'int' },
    ],
    ret: 'int',
  },
  tests: [
    { args: [[3, 2, 1, 5, 6, 4], 2], expect: 5 },
    { args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expect: 4, note: 'duplicates count' },
    { args: [[1], 1], expect: 1, note: 'a single element' },
    { args: [[2, 1], 2], expect: 1, note: 'k is the whole array, so the minimum' },
    { args: [[7, 7, 7, 7], 3], expect: 7, note: 'every value equal' },
    { args: [[-1, -1], 1], expect: -1, note: 'negative values' },
    { args: [[5, 2, 4, 1, 3, 6, 0], 4], expect: 3 },
    { args: [[1, 2, 3, 4, 5], 5], expect: 1, note: 'sorted ascending' },
    { args: [[99, 99, -10000, 10000], 1], expect: 10000, note: 'k = 1 is the maximum' },
    {
      args: [Array(20000).fill(1), 10000],
      expect: 1,
      note: 'many equal values, which slows a naive two-way partition to quadratic',
    },
  ],
  demo: [[3, 2, 1, 5, 6, 4], 2],
  scale: (n) => [Array.from({ length: n }, (_, i) => (i * 37) % 101), Math.max(1, n >> 1)],
  starter: {
    js: `function findKthLargest(nums, k) {
  // nums: number[], k: number  ->  number
}
`,
    cpp: `int findKthLargest(vector<int>& nums, int k) {
    // your code here
}
`,
  },

  solutions: [
    {
      id: 'sort-descending',
      label: 'Sort and index',
      kind: 'brute',
      time: 'O(n log n)',
      space: 'O(log n)',
      blurb:
        'Sort descending and read position `k - 1`. It is one line and it is correct, but it puts every element in order when the question only needs one position. Interviewers usually take this as the starting point and ask for better.',
      code: {
        cpp: {
          lines: [
            'int findKthLargest(vector<int>& nums, int k) {',
            '    sort(nums.begin(), nums.end(), greater<int>());',
            '    return nums[k - 1];',
            '}',
          ],
        },
        js: {
          lines: [
            'function findKthLargest(nums, k) {',
            '  nums.sort((a, b) => b - a);',
            '  return nums[k - 1];',
            '}',
          ],
        },
      },

      run([nums, k]: [number[], number], c) {
        nums.sort((a, b) => {
          c.ops++
          return b - a
        })
        return nums[k - 1]
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'min-heap-k',
      label: 'Keep the k largest in a min-heap',
      kind: 'better',
      time: 'O(n log k)',
      space: 'O(k)',
      blurb:
        'Hold the `k` largest values seen so far in a min-heap, so the smallest of them sits on top. A new value bigger than the top replaces it; anything smaller can never be in the top `k`. After the pass, the top of the heap is the `k`th largest. Each step costs `log k`, and it works on a stream as well as an array. JavaScript has no built-in heap, so the JS version writes the two sift operations by hand.',
      code: {
        cpp: {
          lines: [
            'int findKthLargest(vector<int>& nums, int k) {',
            '    priority_queue<int, vector<int>, greater<int>> heap;',
            '    for (int x : nums) {',
            '        heap.push(x);',
            '        if ((int)heap.size() > k) heap.pop();',
            '    }',
            '    return heap.top();',
            '}',
          ],
        },
        js: {
          lines: [
            'function findKthLargest(nums, k) {',
            '  const heap = [];',
            '  const swap = (a, b) => { [heap[a], heap[b]] = [heap[b], heap[a]]; };',
            '  const up = (i) => {',
            '    while (i > 0) {',
            '      const p = (i - 1) >> 1;',
            '      if (heap[p] <= heap[i]) return;',
            '      swap(p, i);',
            '      i = p;',
            '    }',
            '  };',
            '  const down = (i) => {',
            '    for (;;) {',
            '      const l = 2 * i + 1, r = l + 1;',
            '      let m = i;',
            '      if (l < heap.length && heap[l] < heap[m]) m = l;',
            '      if (r < heap.length && heap[r] < heap[m]) m = r;',
            '      if (m === i) return;',
            '      swap(m, i);',
            '      i = m;',
            '    }',
            '  };',
            '  for (const x of nums) {',
            '    if (heap.length < k) {',
            '      heap.push(x);',
            '      up(heap.length - 1);',
            '    } else if (x > heap[0]) {',
            '      heap[0] = x;',
            '      down(0);',
            '    }',
            '  }',
            '  return heap[0];',
            '}',
          ],
        },
      },

      run([nums, k]: [number[], number], c) {
        const heap: number[] = []
        const swap = (a: number, b: number) => {
          ;[heap[a], heap[b]] = [heap[b], heap[a]]
        }
        const up = (i: number) => {
          while (i > 0) {
            c.ops++
            const p = (i - 1) >> 1
            if (heap[p] <= heap[i]) return
            swap(p, i)
            i = p
          }
        }
        const down = (i: number) => {
          for (;;) {
            c.ops++
            const l = 2 * i + 1
            const r = l + 1
            let m = i
            if (l < heap.length && heap[l] < heap[m]) m = l
            if (r < heap.length && heap[r] < heap[m]) m = r
            if (m === i) return
            swap(m, i)
            i = m
          }
        }
        for (const x of nums) {
          c.ops++
          if (heap.length < k) {
            heap.push(x)
            up(heap.length - 1)
          } else if (x > heap[0]) {
            heap[0] = x
            down(0)
          }
        }
        return heap[0]
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'quickselect',
      label: 'Quickselect with a random pivot',
      kind: 'optimal',
      time: 'O(n) average',
      space: 'O(1)',
      blurb:
        'The `k`th largest is the value that would land at index `n - k` if the array were sorted. Quickselect partitions around a pivot like quicksort, then keeps only the side that contains that index, so the work shrinks by about half each round: n + n/2 + n/4 and so on, which is linear on average. A random pivot keeps an adversarial input from forcing the quadratic worst case, and a three-way partition (less, equal, greater) keeps a long run of equal values from doing the same.',
      code: {
        cpp: {
          lines: [
            'int findKthLargest(vector<int>& nums, int k) {',
            '    int target = nums.size() - k;',
            '    int lo = 0, hi = nums.size() - 1;',
            '    while (true) {',
            '        int pivot = nums[lo + rand() % (hi - lo + 1)];',
            '        int lt = lo, i = lo, gt = hi;',
            '        while (i <= gt) {',
            '            if (nums[i] < pivot) swap(nums[lt++], nums[i++]);',
            '            else if (nums[i] > pivot) swap(nums[i], nums[gt--]);',
            '            else i++;',
            '        }',
            '        if (target < lt) hi = lt - 1;',
            '        else if (target > gt) lo = gt + 1;',
            '        else return pivot;',
            '    }',
            '}',
          ],
        },
        js: {
          lines: [
            'function findKthLargest(nums, k) {',
            '  const target = nums.length - k;',
            '  let lo = 0, hi = nums.length - 1;',
            '  while (true) {',
            '    const pivot = nums[lo + Math.floor(Math.random() * (hi - lo + 1))];',
            '    let lt = lo, i = lo, gt = hi;',
            '    while (i <= gt) {',
            '      if (nums[i] < pivot) {',
            '        [nums[lt], nums[i]] = [nums[i], nums[lt]];',
            '        lt++;',
            '        i++;',
            '      } else if (nums[i] > pivot) {',
            '        [nums[i], nums[gt]] = [nums[gt], nums[i]];',
            '        gt--;',
            '      } else {',
            '        i++;',
            '      }',
            '    }',
            '    if (target < lt) hi = lt - 1;',
            '    else if (target > gt) lo = gt + 1;',
            '    else return pivot;',
            '  }',
            '}',
          ],
        },
      },

      run([nums, k]: [number[], number], c) {
        const target = nums.length - k
        let lo = 0
        let hi = nums.length - 1
        for (;;) {
          const pivot = nums[lo + Math.floor(Math.random() * (hi - lo + 1))]
          let lt = lo
          let i = lo
          let gt = hi
          while (i <= gt) {
            c.ops++
            if (nums[i] < pivot) {
              ;[nums[lt], nums[i]] = [nums[i], nums[lt]]
              lt++
              i++
            } else if (nums[i] > pivot) {
              ;[nums[i], nums[gt]] = [nums[gt], nums[i]]
              gt--
            } else {
              i++
            }
          }
          if (target < lt) hi = lt - 1
          else if (target > gt) lo = gt + 1
          else return pivot
        }
      },
    },
  ],
}
