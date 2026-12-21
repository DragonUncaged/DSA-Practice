import type { Problem } from '@/lib/types'
import { editDistance } from './edit-distance'
import { findTheDuplicateNumber } from './find-the-duplicate-number'
import { kthLargestElementInAnArray } from './kth-largest-element-in-an-array'
import { largestRectangleInHistogram } from './largest-rectangle-in-histogram'
import { lruCache } from './lru-cache'
import { majorityElement } from './majority-element'
import { medianOfTwoSortedArrays } from './median-of-two-sorted-arrays'
import { nextPermutation } from './next-permutation'
import { rottingOranges } from './rotting-oranges'
import { slidingWindowMaximum } from './sliding-window-maximum'
import { sortColors } from './sort-colors'
import { trappingRainWater } from './trapping-rain-water'

/**
 * SDE Sheet problems that no other track brought in, registered as one array
 * so the track can grow without touching the rest of `PROBLEMS`. All of them
 * are practice-only: tests and brute-to-optimal reference solutions, no trace.
 * Order is the sheet's own order, and `meta.ts` lists them the same way.
 */
export const SDE_PROBLEMS: Problem[] = [
  sortColors,
  nextPermutation,
  findTheDuplicateNumber,
  majorityElement,
  trappingRainWater,
  medianOfTwoSortedArrays,
  kthLargestElementInAnArray,
  lruCache,
  largestRectangleInHistogram,
  slidingWindowMaximum,
  rottingOranges,
  editDistance,
]
