import type { DetectedObject } from '@tensorflow-models/coco-ssd'
import { formatConfidence, toTitleCase } from '../lib/format'

interface DrawDetectionOptions {
  sourceWidth: number
  sourceHeight: number
  displayWidth: number
  displayHeight: number
}

const palette = ['#14b8a6', '#2563eb', '#d97706', '#be123c', '#15803d', '#7c3aed']

export function clearDetectionCanvas(canvas: HTMLCanvasElement | null) {
  if (!canvas) {
    return
  }

  const context = canvas.getContext('2d')
  context?.clearRect(0, 0, canvas.width, canvas.height)
}

export function drawDetections(
  canvas: HTMLCanvasElement,
  objects: DetectedObject[],
  options: DrawDetectionOptions,
) {
  const context = canvas.getContext('2d')

  if (!context || options.displayWidth <= 0 || options.displayHeight <= 0) {
    return
  }

  const displayWidth = Math.max(1, Math.round(options.displayWidth))
  const displayHeight = Math.max(1, Math.round(options.displayHeight))
  const pixelRatio = window.devicePixelRatio || 1

  canvas.width = Math.round(displayWidth * pixelRatio)
  canvas.height = Math.round(displayHeight * pixelRatio)
  canvas.style.width = `${displayWidth}px`
  canvas.style.height = `${displayHeight}px`

  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
  context.clearRect(0, 0, displayWidth, displayHeight)

  if (options.sourceWidth <= 0 || options.sourceHeight <= 0) {
    return
  }

  const scaleX = displayWidth / options.sourceWidth
  const scaleY = displayHeight / options.sourceHeight

  for (const [index, object] of objects.entries()) {
    const color = palette[index % palette.length]
    const [sourceX, sourceY, sourceWidth, sourceHeight] = object.bbox
    const x = sourceX * scaleX
    const y = sourceY * scaleY
    const width = sourceWidth * scaleX
    const height = sourceHeight * scaleY
    const label = `${toTitleCase(object.class)} ${formatConfidence(object.score)}`

    context.strokeStyle = color
    context.lineWidth = 3
    context.strokeRect(x, y, width, height)

    context.font =
      '700 13px Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    const labelWidth = Math.min(context.measureText(label).width + 16, displayWidth - 8)
    const labelHeight = 26
    const labelX = Math.max(4, Math.min(x, displayWidth - labelWidth - 4))
    const labelY = y > labelHeight + 8 ? y - labelHeight - 4 : y + 8

    context.fillStyle = color
    fillRoundedRect(context, labelX, labelY, labelWidth, labelHeight, 6)

    context.fillStyle = '#ffffff'
    context.fillText(label, labelX + 8, labelY + 17)
  }
}

function fillRoundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const safeRadius = Math.min(radius, width / 2, height / 2)

  context.beginPath()
  context.moveTo(x + safeRadius, y)
  context.arcTo(x + width, y, x + width, y + height, safeRadius)
  context.arcTo(x + width, y + height, x, y + height, safeRadius)
  context.arcTo(x, y + height, x, y, safeRadius)
  context.arcTo(x, y, x + width, y, safeRadius)
  context.closePath()
  context.fill()
}
