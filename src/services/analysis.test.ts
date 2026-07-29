import type { DetectedObject } from '@tensorflow-models/coco-ssd'
import { describe, expect, it } from 'vitest'
import type { DetectionResult } from '../types/detection'
import { buildPrimaryIdentity, summarizeObjects } from './analysis'

function object(label: string, score: number): DetectedObject {
  return {
    bbox: [0, 0, 10, 10],
    class: label,
    score,
  }
}

function result(overrides: Partial<DetectionResult>): DetectionResult {
  return {
    source: 'image',
    objects: [],
    classifications: [],
    inferenceMs: 42,
    detectedAt: '2026-07-28T00:00:00.000Z',
    frameSize: {
      width: 640,
      height: 480,
    },
    ...overrides,
  }
}

describe('object analysis helpers', () => {
  it('groups detections by class and sorts by strongest confidence', () => {
    expect(
      summarizeObjects([object('cup', 0.7), object('cup', 0.9), object('book', 0.8)]),
    ).toEqual([
      {
        label: 'cup',
        count: 2,
        highestScore: 0.9,
      },
      {
        label: 'book',
        count: 1,
        highestScore: 0.8,
      },
    ])
  })

  it('prefers an object box when the detector is confident', () => {
    const primary = buildPrimaryIdentity(
      result({
        objects: [object('cell phone', 0.91)],
      }),
    )

    expect(primary).toMatchObject({
      label: 'Cell Phone',
      confidence: 0.91,
      kind: 'detector',
    })
  })

  it('falls back to image classification when no object box is found', () => {
    const primary = buildPrimaryIdentity(
      result({
        classifications: [
          {
            label: 'digital camera, reflex camera',
            probability: 0.67,
          },
        ],
      }),
    )

    expect(primary).toMatchObject({
      label: 'Digital Camera',
      confidence: 0.67,
      kind: 'classifier',
    })
  })
})
