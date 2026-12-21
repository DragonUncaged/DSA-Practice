import type { Problem } from '@/lib/types'
import { buildTreeModel } from './tree-utils'

/**
 * LeetCode hands the function two nodes that carry parent pointers and no
 * root, a shape the generic tree argument cannot express. The tests call a
 * provided wrapper instead: it takes the tree in level order plus the two
 * values, builds nodes with parent links, and passes the learner's function
 * the two nodes. The same scaffold-plus-wrapper idea as
 * `nested-list-weight-sum.ts`.
 */
const JS_NODE = [
  '// Provided: every node knows its parent; the root\'s parent is null.',
  'class Node {',
  '  constructor(val) {',
  '    this.val = val;',
  '    this.left = null;',
  '    this.right = null;',
  '    this.parent = null;',
  '  }',
  '}',
  '',
]

const JS_WRAPPER = [
  '',
  '// Provided: the tests call this with the tree in level order and two values.',
  'function lcaFromValues(root, pVal, qVal) {',
  '  const made = new Map();  // TreeNode -> Node',
  '  const order = [root];',
  '  for (let i = 0; i < order.length; i++) {',
  '    const t = order[i];',
  '    made.set(t, new Node(t.val));',
  '    if (t.left) order.push(t.left);',
  '    if (t.right) order.push(t.right);',
  '  }',
  '  const byVal = new Map();',
  '  for (const t of order) {',
  '    const n = made.get(t);',
  '    byVal.set(n.val, n);',
  "    for (const side of ['left', 'right']) {",
  '      if (!t[side]) continue;',
  '      n[side] = made.get(t[side]);',
  '      n[side].parent = n;',
  '    }',
  '  }',
  '  return lowestCommonAncestor(byVal.get(pVal), byVal.get(qVal)).val;',
  '}',
]

const CPP_NODE = [
  "// Provided: every node knows its parent; the root's parent is nullptr.",
  'struct Node {',
  '    int val;',
  '    Node *left = nullptr, *right = nullptr, *parent = nullptr;',
  '    Node(int v) : val(v) {}',
  '};',
  '',
]

const CPP_WRAPPER = [
  '',
  '// Provided: the tests call this with the tree in level order and two values.',
  'int lcaFromValues(TreeNode* root, int pVal, int qVal) {',
  '    unordered_map<TreeNode*, Node*> made;',
  '    unordered_map<int, Node*> byVal;',
  '    vector<TreeNode*> order = {root};',
  '    for (size_t i = 0; i < order.size(); ++i) {',
  '        TreeNode* t = order[i];',
  '        made[t] = byVal[t->val] = new Node(t->val);',
  '        if (t->left) order.push_back(t->left);',
  '        if (t->right) order.push_back(t->right);',
  '    }',
  '    for (TreeNode* t : order) {',
  '        Node* n = made[t];',
  '        if (t->left) { n->left = made[t->left]; n->left->parent = n; }',
  '        if (t->right) { n->right = made[t->right]; n->right->parent = n; }',
  '    }',
  '    return lowestCommonAncestor(byVal[pVal], byVal[qVal])->val;',
  '}',
]

/** A tree that is one long left spine, 1 at the root down to n, in level order. */
const leftChain = (n: number): (number | null)[] => {
  const out: (number | null)[] = [1]
  for (let v = 2; v <= n; v++) out.push(v, null)
  out.pop()
  return out
}

const SAMPLE = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]

/** Parent of every node by value, from the level-order form. */
function parentsOf(level: (number | null)[]) {
  const model = buildTreeModel(level)
  const parent = new Map<number, number | null>()
  for (const node of model.nodes) {
    if (!parent.has(node.value)) parent.set(node.value, null)
    for (const child of [node.left, node.right]) {
      if (child != null) parent.set(model.nodes[child].value, node.value)
    }
  }
  return parent
}

export const lowestCommonAncestorIII: Problem = {
  id: 'lowest-common-ancestor-of-a-binary-tree-iii',
  title: 'Lowest Common Ancestor of a Binary Tree III',
  group: 'Tree',
  pattern: 'Two Pointers up Parent Links',
  difficulty: 'Medium',
  leetcode: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree-iii/',
  statement:
    'Each node of a binary tree has a `parent` pointer as well as `left` and `right`. You are given two nodes `p` and `q` but not the root. Return their lowest common ancestor: the deepest node that has both `p` and `q` as descendants, where a node counts as a descendant of itself. All values are unique and both nodes are in the tree. You write `lowestCommonAncestor(p, q)`; the tests call the provided `lcaFromValues(root, pVal, qVal)`, which builds the nodes with their parent links and hands you `p` and `q`.',
  constraints: [
    '2 <= number of nodes <= 10^5',
    '-10^9 <= Node.val <= 10^9',
    'All Node.val are unique',
    'p != q, and both are in the tree',
  ],
  signature: {
    fn: 'lcaFromValues',
    params: [
      { name: 'root', type: 'tree' },
      { name: 'pVal', type: 'int' },
      { name: 'qVal', type: 'int' },
    ],
    ret: 'int',
  },
  tests: [
    { args: [SAMPLE, 5, 1], expect: 3, note: 'on opposite sides of the root' },
    { args: [SAMPLE, 5, 4], expect: 5, note: 'p is an ancestor of q' },
    { args: [SAMPLE, 7, 8], expect: 3 },
    { args: [SAMPLE, 6, 4], expect: 5, note: 'different depths under the same node' },
    { args: [SAMPLE, 7, 4], expect: 2, note: 'siblings' },
    { args: [SAMPLE, 0, 8], expect: 1 },
    { args: [[1, 2], 1, 2], expect: 1, note: 'the smallest tree' },
    { args: [[1, 2, 3], 3, 2], expect: 1 },
    { args: [[-1000000000, 1000000000], 1000000000, -1000000000], expect: -1000000000, note: 'the value limits' },
    { args: [leftChain(2000), 2000, 1], expect: 1, note: 'a long chain: one node is the root' },
    { args: [leftChain(2000), 1500, 2000], expect: 1500, note: 'a long chain, both deep down' },
  ],
  demo: [SAMPLE, 7, 8],
  scale: (n) => [leftChain(n), n, n - 1],
  starter: {
    js: `${JS_NODE.join('\n')}
function lowestCommonAncestor(p, q) {
  // p, q: Node  ->  Node
}
${JS_WRAPPER.join('\n')}
`,
    cpp: `${CPP_NODE.join('\n')}
Node* lowestCommonAncestor(Node* p, Node* q) {
    // your code here
}
${CPP_WRAPPER.join('\n')}
`,
  },

  solutions: [
    {
      id: 'ancestor-set',
      label: "Record p's ancestors, then climb from q",
      kind: 'brute',
      time: 'O(h)',
      space: 'O(h)',
      blurb:
        'Walk up from `p` to the root and put every node in a set, `p` included. Then walk up from `q`: the first node already in the set is the lowest ancestor they share. It is linear in the height and easy to explain, but it keeps up to a whole root path in memory, and the interviewer will ask whether you can drop that.',
      code: {
        cpp: {
          lines: [
            ...CPP_NODE,
            'Node* lowestCommonAncestor(Node* p, Node* q) {',
            '    unordered_set<Node*> seen;',
            '    for (Node* a = p; a; a = a->parent) seen.insert(a);',
            '    for (Node* b = q; b; b = b->parent)',
            '        if (seen.count(b)) return b;',
            '    return nullptr;',
            '}',
            ...CPP_WRAPPER,
          ],
        },
        js: {
          lines: [
            ...JS_NODE,
            'function lowestCommonAncestor(p, q) {',
            '  const seen = new Set();',
            '  for (let a = p; a; a = a.parent) seen.add(a);',
            '  for (let b = q; b; b = b.parent) {',
            '    if (seen.has(b)) return b;',
            '  }',
            '  return null;',
            '}',
            ...JS_WRAPPER,
          ],
        },
      },

      run([level, pVal, qVal]: [(number | null)[], number, number], c) {
        const parent = parentsOf(level)
        const seen = new Set<number>()
        for (let a: number | null | undefined = pVal; a != null; a = parent.get(a)) {
          c.ops++
          seen.add(a)
        }
        for (let b: number | null | undefined = qVal; b != null; b = parent.get(b)) {
          c.ops++
          if (seen.has(b)) return b
        }
        return null
      },
    },
    // -----------------------------------------------------------------------
    {
      id: 'switching-pointers',
      label: 'Two pointers that switch starting points',
      kind: 'optimal',
      time: 'O(h)',
      space: 'O(1)',
      blurb:
        'Following parent pointers turns each node into the head of a linked list that ends at the root, so this is the same question as where two linked lists meet. Move one pointer up from `p` and one up from `q`. When a pointer runs past the root, restart it at the other node. After the switch both have travelled the same total distance, `depth(p) + depth(q)` minus the shared part, so they land on the lowest common ancestor at the same step. No extra memory, and no need to measure depths first.',
      code: {
        cpp: {
          lines: [
            ...CPP_NODE,
            'Node* lowestCommonAncestor(Node* p, Node* q) {',
            '    Node *a = p, *b = q;',
            '    while (a != b) {',
            '        a = a ? a->parent : q;',
            '        b = b ? b->parent : p;',
            '    }',
            '    return a;',
            '}',
            ...CPP_WRAPPER,
          ],
        },
        js: {
          lines: [
            ...JS_NODE,
            'function lowestCommonAncestor(p, q) {',
            '  let a = p, b = q;',
            '  while (a !== b) {',
            '    a = a ? a.parent : q;',
            '    b = b ? b.parent : p;',
            '  }',
            '  return a;',
            '}',
            ...JS_WRAPPER,
          ],
        },
      },

      run([level, pVal, qVal]: [(number | null)[], number, number], c) {
        const parent = parentsOf(level)
        // undefined stands for "ran past the root"
        let a: number | null | undefined = pVal
        let b: number | null | undefined = qVal
        while (a !== b) {
          c.ops++
          a = a != null ? parent.get(a) : qVal
          b = b != null ? parent.get(b) : pVal
        }
        return a
      },
    },
  ],
}
