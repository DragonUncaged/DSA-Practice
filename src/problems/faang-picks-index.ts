import type { Problem } from '@/lib/types'
import { buildingsWithAnOceanView } from './buildings-with-an-ocean-view'
import { dotProductOfTwoSparseVectors } from './dot-product-of-two-sparse-vectors'
import { employeeFreeTime } from './employee-free-time'
import { lowestCommonAncestorIII } from './lowest-common-ancestor-of-a-binary-tree-iii'
import { maxStack } from './max-stack'
import { minimumKnightMoves } from './minimum-knight-moves'

/**
 * Hand-picked LeetCode Premium problems that candidates keep reporting from
 * FAANG interviews, listed as the Premium track's "FAANG picks" group in
 * `premium.ts`. Practice-only, registered through this one array so the set
 * can grow without touching the rest of `PROBLEMS`; `meta.ts` lists them in
 * the same order.
 */
export const FAANG_PICKS_PROBLEMS: Problem[] = [
  buildingsWithAnOceanView,
  dotProductOfTwoSparseVectors,
  lowestCommonAncestorIII,
  minimumKnightMoves,
  employeeFreeTime,
  maxStack,
]
