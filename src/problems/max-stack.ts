import type { DesignTestCase, Problem } from '@/lib/types'

type Ops = string[]
type Args = number[][]

/** Replays one design test's call log against a reference implementation. */
function replay(
  ops: Ops,
  args: Args,
  s: { push(x: number): void; pop(): number; top(): number; peekMax(): number; popMax(): number },
) {
  const out: (number | null)[] = [null]
  for (let i = 1; i < ops.length; i++) {
    switch (ops[i]) {
      case 'push':
        s.push(args[i][0])
        out.push(null)
        break
      case 'pop':
        out.push(s.pop())
        break
      case 'top':
        out.push(s.top())
        break
      case 'peekMax':
        out.push(s.peekMax())
        break
      case 'popMax':
        out.push(s.popMax())
        break
      default:
        out.push(null)
    }
  }
  return out
}

/** push 1..n, then popMax until empty. */
const climbThenDrain = (n: number): DesignTestCase => ({
  ops: ['MaxStack', ...Array(n).fill('push'), ...Array(n).fill('popMax')],
  args: [[], ...Array.from({ length: n }, (_, i) => [i + 1]), ...Array.from({ length: n }, () => [])],
  expect: [null, ...Array(n).fill(null), ...Array.from({ length: n }, (_, i) => n - i)],
})

export const maxStack: Problem = {
  id: 'max-stack',
  title: 'Max Stack',
  group: 'Design',
  pattern: 'Stack + Ordered Index',
  difficulty: 'Hard',
  leetcode: 'https://leetcode.com/problems/max-stack/',
  statement:
    'Design a `MaxStack` class: a stack that can also find and remove its largest element. `push(x)` adds `x` on top. `pop()` removes and returns the top element. `top()` returns the top element without removing it. `peekMax()` returns the largest element. `popMax()` removes and returns the largest element; if several are equally large, it removes the one nearest the top. `top` should be `O(1)` and every other call `O(log n)`.',
  constraints: [
    '-10^7 <= x <= 10^7',
    'At most 10^5 calls are made',
    'pop, top, peekMax and popMax are only called on a non-empty stack',
  ],

  design: {
    className: 'MaxStack',
    ctor: [],
    methods: [
      { name: 'push', params: [{ name: 'x', type: 'int' }], ret: 'void' },
      { name: 'pop', params: [], ret: 'int' },
      { name: 'top', params: [], ret: 'int' },
      { name: 'peekMax', params: [], ret: 'int' },
      { name: 'popMax', params: [], ret: 'int' },
    ],
  },

  designTests: [
    {
      ops: ['MaxStack', 'push', 'push', 'push', 'top', 'popMax', 'top', 'peekMax', 'pop', 'top'],
      args: [[], [5], [1], [5], [], [], [], [], [], []],
      expect: [null, null, null, null, 5, 5, 1, 5, 1, 5],
    },
    {
      // two equal maximums: popMax takes the one nearer the top each time
      ops: ['MaxStack', 'push', 'push', 'push', 'push', 'popMax', 'top', 'popMax', 'top', 'pop', 'top'],
      args: [[], [3], [9], [1], [9], [], [], [], [], [], []],
      expect: [null, null, null, null, null, 9, 1, 9, 1, 1, 3],
    },
    {
      // negative values
      ops: ['MaxStack', 'push', 'push', 'peekMax', 'pop', 'peekMax', 'top'],
      args: [[], [-5], [-2], [], [], [], []],
      expect: [null, null, null, -2, -2, -5, -5],
    },
    {
      // a plain pop must also take the value out of the max side
      ops: ['MaxStack', 'push', 'push', 'pop', 'peekMax', 'push', 'popMax', 'top'],
      args: [[], [1], [2], [], [], [0], [], []],
      expect: [null, null, null, 2, 1, null, 1, 0],
    },
    {
      // the value limits, and a popMax from the bottom of the stack
      ops: ['MaxStack', 'push', 'push', 'push', 'popMax', 'top', 'peekMax'],
      args: [[], [10000000], [-10000000], [0], [], [], []],
      expect: [null, null, null, null, 10000000, 0, 0],
    },
    climbThenDrain(200),
  ],

  scale: (n) => {
    const t = climbThenDrain(n)
    return [t.ops, t.args]
  },

  starter: {
    js: `class MaxStack {
  constructor() {
    // your fields here
  }

  push(x) {
    // x: number  ->  nothing
  }

  pop() {
    // ->  number, the top element, removed
  }

  top() {
    // ->  number, the top element
  }

  peekMax() {
    // ->  number, the largest element
  }

  popMax() {
    // ->  number, the largest element nearest the top, removed
  }
}
`,
    cpp: `class MaxStack {
public:
    MaxStack() {
        // your fields here
    }

    void push(int x) {
        // your code here
    }

    int pop() {
        // remove and return the top element
    }

    int top() {
        // return the top element
    }

    int peekMax() {
        // return the largest element
    }

    int popMax() {
        // remove and return the largest element nearest the top
    }
};
`,
  },

  solutions: [
    {
      id: 'scan-for-max',
      label: 'A plain stack, scanned for the maximum',
      kind: 'brute',
      time: 'O(n) for peekMax and popMax',
      space: 'O(n)',
      blurb:
        'Keep an ordinary array as the stack. `push`, `pop` and `top` work on its end as usual. `peekMax` scans the whole array, and `popMax` scans from the top down for the first copy of the maximum and cuts it out. It is correct and short, but each max call is linear, and every element above the removed one has to shift down.',
      code: {
        cpp: {
          lines: [
            'class MaxStack {',
            '    vector<int> st;',
            '',
            'public:',
            '    MaxStack() {}',
            '    void push(int x) { st.push_back(x); }',
            '    int pop() { int x = st.back(); st.pop_back(); return x; }',
            '    int top() { return st.back(); }',
            '    int peekMax() { return *max_element(st.begin(), st.end()); }',
            '',
            '    int popMax() {',
            '        int best = (int)st.size() - 1;',
            '        for (int i = best - 1; i >= 0; --i)',
            '            if (st[i] > st[best]) best = i;',
            '        int x = st[best];',
            '        st.erase(st.begin() + best);',
            '        return x;',
            '    }',
            '};',
          ],
        },
        js: {
          lines: [
            'class MaxStack {',
            '  constructor() {',
            '    this.st = [];',
            '  }',
            '',
            '  push(x) { this.st.push(x); }',
            '  pop() { return this.st.pop(); }',
            '  top() { return this.st[this.st.length - 1]; }',
            '  peekMax() { return Math.max(...this.st); }',
            '',
            '  popMax() {',
            '    let best = this.st.length - 1;',
            '    for (let i = best - 1; i >= 0; i--) {',
            '      if (this.st[i] > this.st[best]) best = i;',
            '    }',
            '    return this.st.splice(best, 1)[0];',
            '  }',
            '}',
          ],
        },
      },

      run([ops, args]: [Ops, Args], c) {
        const st: number[] = []
        const scanTop = () => {
          let best = st.length - 1
          for (let i = best - 1; i >= 0; i--) {
            c.ops++
            if (st[i] > st[best]) best = i
          }
          return best
        }
        return replay(ops, args, {
          push: (x) => {
            st.push(x)
          },
          pop: () => st.pop() as number,
          top: () => st[st.length - 1],
          peekMax: () => st[scanTop()],
          popMax: () => st.splice(scanTop(), 1)[0],
        })
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'stack-plus-heap',
      label: 'Stack and a max-heap that share entries, with lazy removal',
      kind: 'optimal',
      time: 'O(log n) per call, amortised',
      space: 'O(n)',
      blurb:
        'The trouble is that the stack orders elements by arrival and the max needs them ordered by value, and a removal from one side has to reach the other. Give every pushed value an id and keep it in two places: a stack in arrival order, and a max-heap ordered by value and then by id, so the newest of equal values comes first. A `pop` or `popMax` takes its entry from one structure and marks the id as removed. The other structure throws away marked entries only when they reach its top. Each entry is pushed and thrown away once, so every call is `O(log n)` amortised. In C++ the same idea can be exact instead of lazy: a `std::list` for the stack and a `std::map` from each value to the list nodes that hold it, so `popMax` can unlink its node directly.',
      code: {
        cpp: {
          lines: [
            'class MaxStack {',
            '    list<int> st;  // the stack, top at the back',
            '    map<int, vector<list<int>::iterator>> where;  // value -> its nodes, newest last',
            '',
            '    int remove(list<int>::iterator it) {',
            '        int x = *it;',
            '        auto& nodes = where[x];',
            '        nodes.pop_back();  // the node removed is always the newest copy of x',
            '        if (nodes.empty()) where.erase(x);',
            '        st.erase(it);',
            '        return x;',
            '    }',
            '',
            'public:',
            '    MaxStack() {}',
            '',
            '    void push(int x) {',
            '        st.push_back(x);',
            '        where[x].push_back(prev(st.end()));',
            '    }',
            '',
            '    int pop() { return remove(prev(st.end())); }',
            '    int top() { return st.back(); }',
            '    int peekMax() { return where.rbegin()->first; }',
            '    int popMax() { return remove(where.rbegin()->second.back()); }',
            '};',
          ],
        },
        js: {
          lines: [
            'class MaxStack {',
            '  constructor() {',
            '    this.stack = [];    // [value, id], top at the end',
            '    this.heap = [];     // [value, id], largest value then newest id on top',
            '    this.gone = new Set();',
            '    this.nextId = 0;',
            '  }',
            '',
            '  above(a, b) {',
            '    const x = this.heap[a], y = this.heap[b];',
            '    return x[0] > y[0] || (x[0] === y[0] && x[1] > y[1]);',
            '  }',
            '',
            '  swap(a, b) {',
            '    [this.heap[a], this.heap[b]] = [this.heap[b], this.heap[a]];',
            '  }',
            '',
            '  heapPush(entry) {',
            '    this.heap.push(entry);',
            '    for (let i = this.heap.length - 1; i > 0;) {',
            '      const p = (i - 1) >> 1;',
            '      if (!this.above(i, p)) break;',
            '      this.swap(i, p);',
            '      i = p;',
            '    }',
            '  }',
            '',
            '  heapPop() {',
            '    const top = this.heap[0];',
            '    const last = this.heap.pop();',
            '    if (this.heap.length) {',
            '      this.heap[0] = last;',
            '      for (let i = 0; ;) {',
            '        const l = 2 * i + 1, r = l + 1;',
            '        let m = i;',
            '        if (l < this.heap.length && this.above(l, m)) m = l;',
            '        if (r < this.heap.length && this.above(r, m)) m = r;',
            '        if (m === i) break;',
            '        this.swap(i, m);',
            '        i = m;',
            '      }',
            '    }',
            '    return top;',
            '  }',
            '',
            '  // drop entries the other structure already removed',
            '  clean() {',
            '    while (this.gone.has(this.stack[this.stack.length - 1][1])) this.stack.pop();',
            '    while (this.gone.has(this.heap[0][1])) this.heapPop();',
            '  }',
            '',
            '  push(x) {',
            '    const entry = [x, this.nextId++];',
            '    this.stack.push(entry);',
            '    this.heapPush(entry);',
            '  }',
            '',
            '  pop() {',
            '    this.clean();',
            '    const [x, id] = this.stack.pop();',
            '    this.gone.add(id);',
            '    return x;',
            '  }',
            '',
            '  top() {',
            '    this.clean();',
            '    return this.stack[this.stack.length - 1][0];',
            '  }',
            '',
            '  peekMax() {',
            '    this.clean();',
            '    return this.heap[0][0];',
            '  }',
            '',
            '  popMax() {',
            '    this.clean();',
            '    const [x, id] = this.heapPop();',
            '    this.gone.add(id);',
            '    return x;',
            '  }',
            '}',
          ],
        },
      },

      run([ops, args]: [Ops, Args], c) {
        type Entry = [number, number]
        const stack: Entry[] = []
        const heap: Entry[] = []
        const gone = new Set<number>()
        let nextId = 0
        const above = (a: number, b: number) =>
          heap[a][0] > heap[b][0] || (heap[a][0] === heap[b][0] && heap[a][1] > heap[b][1])
        const swap = (a: number, b: number) => {
          ;[heap[a], heap[b]] = [heap[b], heap[a]]
        }
        const heapPush = (e: Entry) => {
          heap.push(e)
          for (let i = heap.length - 1; i > 0; ) {
            c.ops++
            const p = (i - 1) >> 1
            if (!above(i, p)) break
            swap(i, p)
            i = p
          }
        }
        const heapPop = () => {
          const top = heap[0]
          const last = heap.pop() as Entry
          if (heap.length) {
            heap[0] = last
            for (let i = 0; ; ) {
              c.ops++
              const l = 2 * i + 1
              const r = l + 1
              let m = i
              if (l < heap.length && above(l, m)) m = l
              if (r < heap.length && above(r, m)) m = r
              if (m === i) break
              swap(i, m)
              i = m
            }
          }
          return top
        }
        const clean = () => {
          while (stack.length && gone.has(stack[stack.length - 1][1])) stack.pop()
          while (heap.length && gone.has(heap[0][1])) heapPop()
        }
        return replay(ops, args, {
          push: (x) => {
            const e: Entry = [x, nextId++]
            stack.push(e)
            heapPush(e)
          },
          pop: () => {
            clean()
            const [x, id] = stack.pop() as Entry
            gone.add(id)
            return x
          },
          top: () => {
            clean()
            return stack[stack.length - 1][0]
          },
          peekMax: () => {
            clean()
            return heap[0][0]
          },
          popMax: () => {
            clean()
            const [x, id] = heapPop()
            gone.add(id)
            return x
          },
        })
      },
    },
  ],
}
