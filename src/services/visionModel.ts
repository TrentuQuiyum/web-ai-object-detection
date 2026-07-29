import type * as cocoSsd from '@tensorflow-models/coco-ssd'
import type * as mobilenet from '@tensorflow-models/mobilenet'
import type * as tf from '@tensorflow/tfjs'
import type { ClassPrediction } from '../types/detection'
import { firstSpecificLabel } from '../lib/format'

type VisionSource =
  | tf.Tensor3D
  | ImageData
  | HTMLImageElement
  | HTMLCanvasElement
  | HTMLVideoElement

interface LoadedModel<TModel> {
  model: TModel
  backend: string
}

let backendPromise: Promise<string> | null = null
let detectorPromise: Promise<LoadedModel<cocoSsd.ObjectDetection>> | null = null
let classifierPromise: Promise<LoadedModel<mobilenet.MobileNet>> | null = null
let tensorflowPromise: Promise<typeof import('@tensorflow/tfjs')> | null = null

async function loadTensorflow() {
  if (!tensorflowPromise) {
    tensorflowPromise = import('@tensorflow/tfjs')
  }

  return tensorflowPromise
}

async function ensureTensorflowBackend() {
  if (!backendPromise) {
    backendPromise = (async () => {
      const tensorflow = await loadTensorflow()

      try {
        await tensorflow.setBackend('webgl')
      } catch {
        await tensorflow.setBackend('cpu')
      }

      await tensorflow.ready()
      return tensorflow.getBackend()
    })()
  }

  return backendPromise
}

export async function loadDetector() {
  if (!detectorPromise) {
    detectorPromise = (async () => {
      const backend = await ensureTensorflowBackend()
      const detectorModule = await import('@tensorflow-models/coco-ssd')
      const model = await detectorModule.load({ base: 'lite_mobilenet_v2' })

      return {
        model,
        backend,
      }
    })()
  }

  return detectorPromise
}

export async function loadClassifier() {
  if (!classifierPromise) {
    classifierPromise = (async () => {
      const backend = await ensureTensorflowBackend()
      const classifierModule = await import('@tensorflow-models/mobilenet')
      const model = await classifierModule.load({
        version: 2,
        alpha: 1.0,
      })

      return {
        model,
        backend,
      }
    })()
  }

  return classifierPromise
}

export function normalizeClassifications(
  predictions: Array<{ className: string; probability: number }>,
): ClassPrediction[] {
  return predictions.map((prediction) => ({
    label: firstSpecificLabel(prediction.className),
    probability: prediction.probability,
  }))
}

export async function detectObjects(
  source: VisionSource,
  maxDetections: number,
  scoreThreshold: number,
) {
  const detector = await loadDetector()
  return detector.model.detect(source, maxDetections, scoreThreshold)
}

export async function classifyImage(
  source: VisionSource,
  topK = 5,
): Promise<ClassPrediction[]> {
  const classifier = await loadClassifier()
  const predictions = await classifier.model.classify(source, topK)
  return normalizeClassifications(predictions)
}
