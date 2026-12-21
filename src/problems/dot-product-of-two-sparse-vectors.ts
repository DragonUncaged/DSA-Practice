import type { Problem } from '@/lib/types'

/**
 * LeetCode drives this as a class whose method takes a second instance, which
 * the design runner cannot pass. So the tests call a provided wrapper that
 * builds both vectors and asks one for its dot product with the other; the
 * learner writes the class itself. See `nested-list-weight-sum.ts` for the
 * same scaffold-plus-wrapper shape.
 */
const JS_WRAPPER = [
  '',
  '// Provided: the tests call this wrapper.',
  'function sparseDotProduct(nums1, nums2) {',
  '  return new SparseVector(nums1).dotProduct(new SparseVector(nums2));',
  '}',
]

const CPP_WRAPPER = [
  '',
  '// Provided: the tests call this wrapper.',
  'int sparseDotProduct(vector<int>& nums1, vector<int>& nums2) {',
  '    SparseVector a(nums1), b(nums2);',
  '    return a.dotProduct(b);',
  '}',
]

export const dotProductOfTwoSparseVectors: Problem = {
  id: 'dot-product-of-two-sparse-vectors',
  title: 'Dot Product of Two Sparse Vectors',
  group: 'Design',
  pattern: 'Index-Value Pairs',
  difficulty: 'Medium',
  leetcode: 'https://leetcode.com/problems/dot-product-of-two-sparse-vectors/',
  statement:
    'A sparse vector is mostly zeros. Write a `SparseVector` class: the constructor takes the full array `nums` and should keep only what it needs, and `dotProduct(vec)` returns the dot product with another `SparseVector` of the same length, the sum of `nums1[i] * nums2[i]` over every `i`. Store the vector so that the work depends on how many non-zero values there are, not on the length. The tests call the provided `sparseDotProduct(nums1, nums2)`, which builds both vectors and calls `dotProduct`. A common follow-up: what if only one of the two vectors is sparse?',
  constraints: [
    'nums1.length == nums2.length',
    '1 <= n <= 10^5',
    '0 <= nums1[i], nums2[i] <= 100',
  ],
  signature: {
    fn: 'sparseDotProduct',
    params: [
      { name: 'nums1', type: 'int[]' },
      { name: 'nums2', type: 'int[]' },
    ],
    ret: 'int',
  },
  tests: [
    { args: [[1, 0, 0, 2, 3], [0, 3, 0, 4, 0]], expect: 8, note: 'only index 3 overlaps: 2 * 4' },
    { args: [[0, 1, 0, 0, 0], [0, 0, 0, 0, 2]], expect: 0, note: 'no overlapping non-zero entries' },
    { args: [[0, 1, 0, 0, 2, 0, 0], [1, 0, 0, 0, 3, 0, 4]], expect: 6 },
    { args: [[0], [0]], expect: 0, note: 'one zero each' },
    { args: [[5], [7]], expect: 35, note: 'a single non-zero pair' },
    { args: [[1, 2, 3], [4, 5, 6]], expect: 32, note: 'nothing sparse at all' },
    { args: [[0, 0, 0, 0], [1, 2, 3, 4]], expect: 0, note: 'one vector is all zeros' },
    { args: [[100, 0, 100], [100, 100, 100]], expect: 20000, note: 'the largest values' },
    {
      args: [
        Array.from({ length: 100000 }, (_, i) => (i % 1000 === 0 ? 2 : 0)),
        Array.from({ length: 100000 }, (_, i) => (i % 500 === 0 ? 3 : 0)),
      ],
      expect: 600,
      note: 'the longest vectors, about one value in a thousand set',
    },
  ],
  demo: [[1, 0, 0, 2, 3], [0, 3, 0, 4, 0]],
  scale: (n) => [
    Array.from({ length: n }, (_, i) => (i % 3 === 0 ? 1 : 0)),
    Array.from({ length: n }, (_, i) => (i % 2 === 0 ? 2 : 0)),
  ],
  starter: {
    js: `class SparseVector {
  constructor(nums) {
    // nums: number[] — keep only what dotProduct needs
  }

  dotProduct(vec) {
    // vec: SparseVector  ->  number
  }
}
${JS_WRAPPER.join('\n')}
`,
    cpp: `class SparseVector {
public:
    SparseVector(vector<int>& nums) {
        // keep only what dotProduct needs
    }

    int dotProduct(SparseVector& vec) {
        // your code here
    }
};
${CPP_WRAPPER.join('\n')}
`,
  },

  solutions: [
    {
      id: 'keep-the-dense-array',
      label: 'Keep the whole array and multiply every position',
      kind: 'brute',
      time: 'O(n) per product',
      space: 'O(n)',
      blurb:
        'Store `nums` as it is and multiply position by position. The answer is right, but it walks every zero, so a vector of a hundred thousand entries with ten non-zero values still costs a hundred thousand steps. This is the version the interviewer expects you to improve on.',
      code: {
        cpp: {
          lines: [
            'class SparseVector {',
            'public:',
            '    vector<int> vals;',
            '    SparseVector(vector<int>& nums) : vals(nums) {}',
            '',
            '    int dotProduct(SparseVector& vec) {',
            '        int sum = 0;',
            '        for (size_t i = 0; i < vals.size(); ++i) sum += vals[i] * vec.vals[i];',
            '        return sum;',
            '    }',
            '};',
            ...CPP_WRAPPER,
          ],
        },
        js: {
          lines: [
            'class SparseVector {',
            '  constructor(nums) {',
            '    this.vals = nums.slice();',
            '  }',
            '',
            '  dotProduct(vec) {',
            '    let sum = 0;',
            '    for (let i = 0; i < this.vals.length; i++) sum += this.vals[i] * vec.vals[i];',
            '    return sum;',
            '  }',
            '}',
            ...JS_WRAPPER,
          ],
        },
      },

      run([nums1, nums2]: [number[], number[]], c) {
        let sum = 0
        for (let i = 0; i < nums1.length; i++) {
          c.ops++
          sum += nums1[i] * nums2[i]
        }
        return sum
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'hash-map',
      label: 'Hash map from index to value',
      kind: 'better',
      time: 'O(min(L1, L2)) per product',
      space: 'O(L)',
      blurb:
        'Keep only the non-zero entries, in a map from index to value. For the product, walk the smaller map and look each index up in the other one. The work now depends on the number of non-zero values, L, not on the length. Interviewers often push back on this one: hashing every index has real overhead, and a hash map of a huge vector is not cheap to build. That leads to the next version.',
      code: {
        cpp: {
          lines: [
            'class SparseVector {',
            'public:',
            '    unordered_map<int, int> vals;  // index -> non-zero value',
            '    SparseVector(vector<int>& nums) {',
            '        for (int i = 0; i < (int)nums.size(); ++i)',
            '            if (nums[i] != 0) vals[i] = nums[i];',
            '    }',
            '',
            '    int dotProduct(SparseVector& vec) {',
            '        if (vals.size() > vec.vals.size()) return vec.dotProduct(*this);',
            '        int sum = 0;',
            '        for (auto& [i, v] : vals) {',
            '            auto it = vec.vals.find(i);',
            '            if (it != vec.vals.end()) sum += v * it->second;',
            '        }',
            '        return sum;',
            '    }',
            '};',
            ...CPP_WRAPPER,
          ],
        },
        js: {
          lines: [
            'class SparseVector {',
            '  constructor(nums) {',
            '    this.vals = new Map();  // index -> non-zero value',
            '    nums.forEach((v, i) => { if (v !== 0) this.vals.set(i, v); });',
            '  }',
            '',
            '  dotProduct(vec) {',
            '    if (this.vals.size > vec.vals.size) return vec.dotProduct(this);',
            '    let sum = 0;',
            '    for (const [i, v] of this.vals) {',
            '      if (vec.vals.has(i)) sum += v * vec.vals.get(i);',
            '    }',
            '    return sum;',
            '  }',
            '}',
            ...JS_WRAPPER,
          ],
        },
      },

      run([nums1, nums2]: [number[], number[]], c) {
        const toMap = (nums: number[]) => {
          const m = new Map<number, number>()
          nums.forEach((v, i) => {
            if (v !== 0) m.set(i, v)
          })
          return m
        }
        let a = toMap(nums1)
        let b = toMap(nums2)
        if (a.size > b.size) [a, b] = [b, a]
        let sum = 0
        for (const [i, v] of a) {
          c.ops++
          const w = b.get(i)
          if (w !== undefined) sum += v * w
        }
        return sum
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'sorted-pairs',
      label: 'Sorted (index, value) pairs and two pointers',
      kind: 'optimal',
      time: 'O(L1 + L2) per product',
      space: 'O(L)',
      blurb:
        'Keep the non-zero entries as a list of `(index, value)` pairs. The constructor scans left to right, so the list comes out sorted by index. The product is then a merge: two pointers move through both lists, multiplying when the indices match and otherwise advancing whichever index is smaller. There is no hashing, the memory is two plain arrays, and the same lists can be stored or streamed. For the follow-up where one vector is dense and the other sparse, walk the short list and binary-search each index in the long one, which costs `L1 * log(L2)`.',
      code: {
        cpp: {
          lines: [
            'class SparseVector {',
            'public:',
            '    vector<pair<int, int>> pairs;  // (index, value), sorted by index',
            '    SparseVector(vector<int>& nums) {',
            '        for (int i = 0; i < (int)nums.size(); ++i)',
            '            if (nums[i] != 0) pairs.push_back({i, nums[i]});',
            '    }',
            '',
            '    int dotProduct(SparseVector& vec) {',
            '        int sum = 0;',
            '        size_t i = 0, j = 0;',
            '        while (i < pairs.size() && j < vec.pairs.size()) {',
            '            if (pairs[i].first == vec.pairs[j].first)',
            '                sum += pairs[i++].second * vec.pairs[j++].second;',
            '            else if (pairs[i].first < vec.pairs[j].first) i++;',
            '            else j++;',
            '        }',
            '        return sum;',
            '    }',
            '};',
            ...CPP_WRAPPER,
          ],
        },
        js: {
          lines: [
            'class SparseVector {',
            '  constructor(nums) {',
            '    this.pairs = [];  // [index, value], sorted by index',
            '    nums.forEach((v, i) => { if (v !== 0) this.pairs.push([i, v]); });',
            '  }',
            '',
            '  dotProduct(vec) {',
            '    const a = this.pairs, b = vec.pairs;',
            '    let i = 0, j = 0, sum = 0;',
            '    while (i < a.length && j < b.length) {',
            '      if (a[i][0] === b[j][0]) sum += a[i++][1] * b[j++][1];',
            '      else if (a[i][0] < b[j][0]) i++;',
            '      else j++;',
            '    }',
            '    return sum;',
            '  }',
            '}',
            ...JS_WRAPPER,
          ],
        },
      },

      run([nums1, nums2]: [number[], number[]], c) {
        const toPairs = (nums: number[]) => {
          const out: [number, number][] = []
          nums.forEach((v, i) => {
            if (v !== 0) out.push([i, v])
          })
          return out
        }
        const a = toPairs(nums1)
        const b = toPairs(nums2)
        let i = 0
        let j = 0
        let sum = 0
        while (i < a.length && j < b.length) {
          c.ops++
          if (a[i][0] === b[j][0]) sum += a[i++][1] * b[j++][1]
          else if (a[i][0] < b[j][0]) i++
          else j++
        }
        return sum
      },
    },
  ],
}
