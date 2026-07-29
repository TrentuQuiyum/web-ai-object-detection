import type { DetectedObject } from '@tensorflow-models/coco-ssd'
import type {
  DetectionResult,
  DetectionSummary,
  PrimaryIdentity,
} from '../types/detection'
import { firstSpecificLabel, toTitleCase } from '../lib/format'

export function summarizeObjects(objects: DetectedObject[]): DetectionSummary[] {
  const summaries = new Map<string, DetectionSummary>()

  for (const object of objects) {
    const current = summaries.get(object.class)

    if (!current) {
      summaries.set(object.class, {
        label: object.class,
        count: 1,
        highestScore: object.score,
      })
      continue
    }

    summaries.set(object.class, {
      ...current,
      count: current.count + 1,
      highestScore: Math.max(current.highestScore, object.score),
    })
  }

  return [...summaries.values()].sort((left, right) => {
    return right.highestScore - left.highestScore
  })
}

export function buildPrimaryIdentity(
  result: DetectionResult | null,
): PrimaryIdentity {
  if (!result) {
    return {
      label: 'No object yet',
      confidence: 0,
      kind: 'none',
      detail: 'Waiting for a camera frame or image.',
    }
  }

  const topObject = [...result.objects].sort((left, right) => {
    return right.score - left.score
  })[0]
  const topClassification = result.classifications[0]

  if (topObject) {
    const objectLabel = toTitleCase(topObject.class)
    const detailLabel = topClassification
      ? toTitleCase(topClassification.label)
      : undefined

    if (
      topClassification &&
      detailLabel &&
      topClassification.probability >= 0.25 &&
      !detailLabel.toLowerCase().includes(firstSpecificLabel(topObject.class))
    ) {
      return {
        label: `${objectLabel}: ${detailLabel}`,
        confidence: topObject.score,
        kind: 'detector',
        detail: `Specific classifier confidence: ${Math.round(
          topClassification.probability * 100,
        )}%.`,
      }
    }

    return {
      label: objectLabel,
      confidence: topObject.score,
      kind: 'detector',
      detail: `${result.objects.length} object${
        result.objects.length === 1 ? '' : 's'
      } found in the frame.`,
    }
  }

  if (topClassification) {
    return {
      label: toTitleCase(topClassification.label),
      confidence: topClassification.probability,
      kind: 'classifier',
      detail: 'Object boxes were not confident, so the image classifier answered.',
    }
  }

  return {
    label: 'Unknown object',
    confidence: 0,
    kind: 'none',
    detail: 'No confident model output yet.',
  }
}
