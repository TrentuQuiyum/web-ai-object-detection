import type { DetectedObject } from '@tensorflow-models/coco-ssd'

export type ModelLoadState = 'idle' | 'loading' | 'ready' | 'error'

export type SourceMode = 'camera' | 'image'

export interface DetectionOptions {
  maxDetections: number
  scoreThreshold: number
  includeClassification: boolean
}

export interface ClassPrediction {
  label: string
  probability: number
}

export interface DetectionResult {
  source: SourceMode
  objects: DetectedObject[]
  classifications: ClassPrediction[]
  inferenceMs: number
  detectedAt: string
  frameSize: {
    width: number
    height: number
  }
}

export interface ModelStatus {
  detector: ModelLoadState
  classifier: ModelLoadState
  backend?: string
  error?: string
}

export interface DetectionSummary {
  label: string
  count: number
  highestScore: number
}

export interface PrimaryIdentity {
  label: string
  confidence: number
  kind: 'detector' | 'classifier' | 'none'
  detail: string
}
