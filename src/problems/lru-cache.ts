import type { Problem } from '@/lib/types'

/** One reference implementation per rung, replayed over a design test's call log. */
function replay(
  ops: string[],
  args: number[][],
  cache: { get(key: number): number; put(key: number, value: number): void },
) {
  const out: (number | null)[] = [null]
  for (let i = 1; i < ops.length; i++) {
    if (ops[i] === 'get') out.push(cache.get(args[i][0]))
    else if (ops[i] === 'put') {
      cache.put(args[i][0], args[i][1])
      out.push(null)
    } else out.push(null)
  }
  return out
}

export const lruCache: Problem = {
  id: 'lru-cache',
  title: 'LRU Cache',
  group: 'Design',
  pattern: 'Hash Map + Doubly Linked List',
  difficulty: 'Medium',
  leetcode: 'https://leetcode.com/problems/lru-cache/',
  statement:
    'Design a `LRUCache` class, a key-value store with a fixed `capacity` that evicts the least recently used key when it is full. `get(key)` returns the value for `key`, or `-1` if it is not stored, and counts as a use. `put(key, value)` inserts or updates `key` and counts as a use; if that pushes the cache over `capacity`, the key that was used longest ago is removed first. Both calls must run in `O(1)` average time.',
  constraints: [
    '1 <= capacity <= 3000',
    '0 <= key <= 10^4',
    '0 <= value <= 10^5',
    'At most 2 * 10^5 calls are made to get and put',
  ],

  design: {
    className: 'LRUCache',
    ctor: [{ name: 'capacity', type: 'int' }],
    methods: [
      { name: 'get', params: [{ name: 'key', type: 'int' }], ret: 'int' },
      {
        name: 'put',
        params: [
          { name: 'key', type: 'int' },
          { name: 'value', type: 'int' },
        ],
        ret: 'void',
      },
    ],
  },

  designTests: [
    {
      ops: ['LRUCache', 'put', 'put', 'get', 'put', 'get', 'put', 'get', 'get', 'get'],
      args: [[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]],
      expect: [null, null, null, 1, null, -1, null, -1, 3, 4],
    },
    {
      // capacity one: every new key pushes the previous one out
      ops: ['LRUCache', 'put', 'get', 'put', 'get', 'get'],
      args: [[1], [2, 1], [2], [3, 2], [2], [3]],
      expect: [null, null, 1, null, -1, 2],
    },
    {
      // updating a key refreshes it, so the other key is the one evicted
      ops: ['LRUCache', 'put', 'put', 'put', 'put', 'get', 'get'],
      args: [[2], [2, 1], [1, 1], [2, 3], [4, 1], [1], [2]],
      expect: [null, null, null, null, null, -1, 3],
    },
    {
      // a get is a use too: reading key 1 saves it and evicts key 2 instead
      ops: ['LRUCache', 'put', 'put', 'get', 'put', 'get', 'get', 'get'],
      args: [[2], [1, 1], [2, 2], [1], [3, 3], [1], [2], [3]],
      expect: [null, null, null, 1, null, 1, -1, 3],
    },
    {
      // reading an empty cache, and key 0 with value 0
      ops: ['LRUCache', 'get', 'put', 'get', 'get'],
      args: [[1], [0], [0, 0], [0], [1]],
      expect: [null, -1, null, 0, -1],
    },
    {
      // updating a key in a full cache must not evict anything
      ops: ['LRUCache', 'put', 'put', 'put', 'get', 'get'],
      args: [[2], [1, 10], [2, 20], [1, 15], [1], [2]],
      expect: [null, null, null, null, 15, 20],
    },
  ],

  // n calls against a cache half that size: puts that keep evicting, then gets
  scale: (n) => {
    const ops = ['LRUCache']
    const args: number[][] = [[Math.max(1, n >> 1)]]
    for (let i = 0; i < n; i++) {
      ops.push('put')
      args.push([i, i])
    }
    for (let i = 0; i < n; i++) {
      ops.push('get')
      args.push([i])
    }
    return [ops, args]
  },

  starter: {
    js: `class LRUCache {
  constructor(capacity) {
    // capacity: number
  }

  get(key) {
    // key: number  ->  number, or -1 if key is not stored
  }

  put(key, value) {
    // key: number, value: number  ->  nothing
  }
}
`,
    cpp: `class LRUCache {
public:
    LRUCache(int capacity) {
        // your code here
    }

    int get(int key) {
        // return the value, or -1 if key is not stored
    }

    void put(int key, int value) {
        // your code here
    }
};
`,
  },

  solutions: [
    {
      id: 'recency-list',
      label: 'Keep entries in a list ordered by last use',
      kind: 'brute',
      time: 'O(capacity) per call',
      space: 'O(capacity)',
      blurb:
        'Store `[key, value]` pairs in an array with the most recently used at the end. Every call searches the array for the key, moves the pair to the end, and evicts from the front when the array grows past `capacity`. It behaves exactly like an LRU cache, but the search and the shift make each call linear in the capacity.',
      code: {
        cpp: {
          lines: [
            'class LRUCache {',
            '    vector<pair<int, int>> items;  // oldest first',
            '    int cap;',
            '',
            '    int find(int key) {',
            '        for (int i = 0; i < (int)items.size(); ++i)',
            '            if (items[i].first == key) return i;',
            '        return -1;',
            '    }',
            '',
            'public:',
            '    LRUCache(int capacity) : cap(capacity) {}',
            '',
            '    int get(int key) {',
            '        int i = find(key);',
            '        if (i < 0) return -1;',
            '        auto item = items[i];',
            '        items.erase(items.begin() + i);',
            '        items.push_back(item);',
            '        return item.second;',
            '    }',
            '',
            '    void put(int key, int value) {',
            '        int i = find(key);',
            '        if (i >= 0) items.erase(items.begin() + i);',
            '        items.push_back({key, value});',
            '        if ((int)items.size() > cap) items.erase(items.begin());',
            '    }',
            '};',
          ],
        },
        js: {
          lines: [
            'class LRUCache {',
            '  constructor(capacity) {',
            '    this.cap = capacity;',
            '    this.items = [];  // [key, value], oldest first',
            '  }',
            '',
            '  get(key) {',
            '    const i = this.items.findIndex(([k]) => k === key);',
            '    if (i < 0) return -1;',
            '    const [item] = this.items.splice(i, 1);',
            '    this.items.push(item);',
            '    return item[1];',
            '  }',
            '',
            '  put(key, value) {',
            '    const i = this.items.findIndex(([k]) => k === key);',
            '    if (i >= 0) this.items.splice(i, 1);',
            '    this.items.push([key, value]);',
            '    if (this.items.length > this.cap) this.items.shift();',
            '  }',
            '}',
          ],
        },
      },

      run([ops, args]: [string[], number[][]], c) {
        const cap = args[0][0]
        const items: [number, number][] = []
        const find = (key: number) => {
          for (let i = 0; i < items.length; i++) {
            c.ops++
            if (items[i][0] === key) return i
          }
          return -1
        }
        return replay(ops, args, {
          get(key) {
            const i = find(key)
            if (i < 0) return -1
            const [item] = items.splice(i, 1)
            items.push(item)
            return item[1]
          },
          put(key, value) {
            const i = find(key)
            if (i >= 0) items.splice(i, 1)
            items.push([key, value])
            if (items.length > cap) items.shift()
          },
        })
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'map-plus-linked-list',
      label: 'Hash map into a doubly linked list',
      kind: 'optimal',
      time: 'O(1) per call',
      space: 'O(capacity)',
      blurb:
        'Two structures, each covering the other\'s weak spot. A doubly linked list keeps the entries in order of use and can unlink or move any node in O(1), but cannot find a key quickly. A hash map from key to node finds any entry in O(1), but has no order. Together: look the node up in the map, move it to the front of the list on every use, and when the cache is full drop the node at the back and delete its key from the map. Sentinel head and tail nodes remove every empty-list special case. In C++, `std::list::splice` moves a node without reallocating it. In JavaScript a `Map` also keeps insertion order, so deleting and re-setting a key does the same job, but interviewers usually want to see the list built by hand.',
      code: {
        cpp: {
          lines: [
            'class LRUCache {',
            '    int cap;',
            '    list<pair<int, int>> order;  // most recent at the front',
            '    unordered_map<int, list<pair<int, int>>::iterator> where;',
            '',
            'public:',
            '    LRUCache(int capacity) : cap(capacity) {}',
            '',
            '    int get(int key) {',
            '        auto it = where.find(key);',
            '        if (it == where.end()) return -1;',
            '        order.splice(order.begin(), order, it->second);',
            '        return it->second->second;',
            '    }',
            '',
            '    void put(int key, int value) {',
            '        auto it = where.find(key);',
            '        if (it != where.end()) {',
            '            it->second->second = value;',
            '            order.splice(order.begin(), order, it->second);',
            '            return;',
            '        }',
            '        order.push_front({key, value});',
            '        where[key] = order.begin();',
            '        if ((int)order.size() > cap) {',
            '            where.erase(order.back().first);',
            '            order.pop_back();',
            '        }',
            '    }',
            '};',
          ],
        },
        js: {
          lines: [
            'class LRUCache {',
            '  constructor(capacity) {',
            '    this.cap = capacity;',
            '    this.map = new Map();  // key -> node',
            '    this.head = { prev: null, next: null };  // most recent side',
            '    this.tail = { prev: this.head, next: null };',
            '    this.head.next = this.tail;',
            '  }',
            '',
            '  unlink(node) {',
            '    node.prev.next = node.next;',
            '    node.next.prev = node.prev;',
            '  }',
            '',
            '  pushFront(node) {',
            '    node.prev = this.head;',
            '    node.next = this.head.next;',
            '    this.head.next.prev = node;',
            '    this.head.next = node;',
            '  }',
            '',
            '  get(key) {',
            '    const node = this.map.get(key);',
            '    if (!node) return -1;',
            '    this.unlink(node);',
            '    this.pushFront(node);',
            '    return node.value;',
            '  }',
            '',
            '  put(key, value) {',
            '    let node = this.map.get(key);',
            '    if (node) {',
            '      node.value = value;',
            '      this.unlink(node);',
            '    } else {',
            '      node = { key, value, prev: null, next: null };',
            '      this.map.set(key, node);',
            '    }',
            '    this.pushFront(node);',
            '    if (this.map.size > this.cap) {',
            '      const old = this.tail.prev;',
            '      this.unlink(old);',
            '      this.map.delete(old.key);',
            '    }',
            '  }',
            '}',
          ],
        },
      },

      run([ops, args]: [string[], number[][]], c) {
        interface Node {
          key: number
          value: number
          prev: Node | null
          next: Node | null
        }
        const cap = args[0][0]
        const map = new Map<number, Node>()
        const head: Node = { key: -1, value: -1, prev: null, next: null }
        const tail: Node = { key: -1, value: -1, prev: head, next: null }
        head.next = tail
        const unlink = (node: Node) => {
          node.prev!.next = node.next
          node.next!.prev = node.prev
        }
        const pushFront = (node: Node) => {
          node.prev = head
          node.next = head.next
          head.next!.prev = node
          head.next = node
        }
        return replay(ops, args, {
          get(key) {
            c.ops++
            const node = map.get(key)
            if (!node) return -1
            unlink(node)
            pushFront(node)
            return node.value
          },
          put(key, value) {
            c.ops++
            let node = map.get(key)
            if (node) {
              node.value = value
              unlink(node)
            } else {
              node = { key, value, prev: null, next: null }
              map.set(key, node)
            }
            pushFront(node)
            if (map.size > cap) {
              const old = tail.prev!
              unlink(old)
              map.delete(old.key)
            }
          },
        })
      },
    },
  ],
}
