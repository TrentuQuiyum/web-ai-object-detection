import type { DetectedObject } from '@tensorflow-models/coco-ssd'
import type { ChangeEvent } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  ImagePlus,
  LoaderCircle,
  RefreshCw,
  Upload,
} from 'lucide-react'
import type { DetectionOptions, DetectionResult, ModelStatus } from '../types/detection'
import { getErrorMessage } from '../lib/errors'
import { useElementSize } from '../hooks/useElementSize'
import { clearDetectionCanvas, drawDetections } from '../utils/drawDetections'
import { classifyImage, detectObjects, loadClassifier, loadDetector } from '../services/visionModel'

interface ImageAnalyzerProps {
  options: DetectionOptions
  onResult: (result: DetectionResult) => void
  onStatusChange: (status: Partial<ModelStatus>) => void
}

export function ImageAnalyzer({
  options,
  onResult,
  onStatusChange,
}: ImageAnalyzerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const imageRef = useRef<HTMLImageElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const objectUrlRef = useRef<string | null>(null)
  const { ref: stageRef, size: stageSize } = useElementSize<HTMLDivElement>()
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [fileName, setFileName] = useState('No image selected')
  const [aspectRatio, setAspectRatio] = useState('16 / 9')
  const [error, setError] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [lastObjects, setLastObjects] = useState<DetectedObject[]>([])

  const analyzeCurrentImage = useCallback(async () => {
    const image = imageRef.current
    const canvas = canvasRef.current
    const stage = stageRef.current

    if (!image || !canvas || !stage || !image.complete || image.naturalWidth === 0) {
      return
    }

    setIsAnalyzing(true)
    setError(null)

    const startedAt = performance.now()

    try {
      onStatusChange({
        detector: 'loading',
        error: undefined,
      })

      const detector = await loadDetector()
      onStatusChange({
        detector: 'ready',
        backend: detector.backend,
        error: undefined,
      })

      const objects = await detectObjects(
        image,
        options.maxDetections,
        options.scoreThreshold,
      )
      let classifications: DetectionResult['classifications'] = []

      if (options.includeClassification) {
        onStatusChange({
          classifier: 'loading',
          error: undefined,
        })
        const classifier = await loadClassifier()
        classifications = await classifyImage(image, 5)
        onStatusChange({
          classifier: 'ready',
          backend: classifier.backend,
          error: undefined,
        })
      } else {
        onStatusChange({
          classifier: 'idle',
        })
      }

      const rect = stage.getBoundingClientRect()
      drawDetections(canvas, objects, {
        sourceWidth: image.naturalWidth,
        sourceHeight: image.naturalHeight,
        displayWidth: rect.width,
        displayHeight: rect.height,
      })
      setLastObjects(objects)

      onResult({
        source: 'image',
        objects,
        classifications,
        inferenceMs: performance.now() - startedAt,
        detectedAt: new Date().toISOString(),
        frameSize: {
          width: image.naturalWidth,
          height: image.naturalHeight,
        },
      })
    } catch (caughtError) {
      const message = getErrorMessage(caughtError)
      setError(message)
      onStatusChange({
        detector: 'error',
        error: message,
      })
    } finally {
      setIsAnalyzing(false)
    }
  }, [
    onResult,
    onStatusChange,
    options.includeClassification,
    options.maxDetections,
    options.scoreThreshold,
    stageRef,
  ])

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''

    if (!file) {
      return
    }

    if (!file.type.startsWith('image/')) {
      setError('Please choose a valid image file.')
      return
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
    }

    const nextUrl = URL.createObjectURL(file)
    objectUrlRef.current = nextUrl
    setImageUrl(nextUrl)
    setFileName(file.name)
    setLastObjects([])
    setError(null)
    clearDetectionCanvas(canvasRef.current)
  }

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const image = imageRef.current
    const canvas = canvasRef.current

    if (!image || !canvas || !image.complete || image.naturalWidth === 0) {
      return
    }

    drawDetections(canvas, lastObjects, {
      sourceWidth: image.naturalWidth,
      sourceHeight: image.naturalHeight,
      displayWidth: stageSize.width,
      displayHeight: stageSize.height,
    })
  }, [lastObjects, stageSize.height, stageSize.width])

  return (
    <article className="detector-panel">
      <div className="panel-toolbar">
        <div className="toolbar-title">
          <h2>Image upload</h2>
          <p>{fileName}</p>
        </div>
        <div className="toolbar-actions">
          <input
            ref={fileInputRef}
            className="visually-hidden"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
          />
          <button
            type="button"
            className="secondary-button"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={17} aria-hidden="true" />
            Choose
          </button>
          <button
            type="button"
            className="primary-button"
            disabled={!imageUrl || isAnalyzing}
            onClick={() => void analyzeCurrentImage()}
          >
            {isAnalyzing ? (
              <LoaderCircle className="spin" size={17} aria-hidden="true" />
            ) : (
              <RefreshCw size={17} aria-hidden="true" />
            )}
            Analyze
          </button>
        </div>
      </div>

      <div ref={stageRef} className="vision-stage" style={{ aspectRatio }}>
        {imageUrl ? (
          <img
            ref={imageRef}
            src={imageUrl}
            alt="Selected object detection source"
            onLoad={() => {
              const image = imageRef.current

              if (image?.naturalWidth && image.naturalHeight) {
                setAspectRatio(`${image.naturalWidth} / ${image.naturalHeight}`)
              }

              void analyzeCurrentImage()
            }}
          />
        ) : (
          <div className="stage-placeholder">
            <ImagePlus size={46} aria-hidden="true" />
            <h2>No image selected</h2>
            <p>Choose a photo to inspect objects and labels.</p>
          </div>
        )}
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>

      {error ? (
        <p className="inline-alert">
          <AlertTriangle size={18} aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </article>
  )
}
