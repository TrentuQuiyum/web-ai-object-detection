import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Camera, LoaderCircle, Play, Square } from 'lucide-react'
import type {
  ClassPrediction,
  DetectionOptions,
  DetectionResult,
  ModelStatus,
} from '../types/detection'
import { getErrorMessage } from '../lib/errors'
import { useCamera } from '../hooks/useCamera'
import { useElementSize } from '../hooks/useElementSize'
import { clearDetectionCanvas, drawDetections } from '../utils/drawDetections'
import {
  loadClassifier,
  loadDetector,
  normalizeClassifications,
} from '../services/visionModel'

interface CameraDetectorProps {
  options: DetectionOptions
  onResult: (result: DetectionResult) => void
  onStatusChange: (status: Partial<ModelStatus>) => void
}

export function CameraDetector({
  options,
  onResult,
  onStatusChange,
}: CameraDetectorProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const optionsRef = useRef(options)
  const stageSizeRef = useRef({ width: 0, height: 0 })
  const { ref: stageRef, size: stageSize } = useElementSize<HTMLDivElement>()
  const [aspectRatio, setAspectRatio] = useState('16 / 9')
  const {
    stream,
    isActive,
    isStarting,
    error: cameraError,
    startCamera,
    stopCamera,
  } = useCamera()

  useEffect(() => {
    optionsRef.current = options
  }, [options])

  useEffect(() => {
    stageSizeRef.current = stageSize
  }, [stageSize])

  useEffect(() => {
    const video = videoRef.current

    if (!video || !stream) {
      return undefined
    }

    video.srcObject = stream

    const handleMetadata = () => {
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        setAspectRatio(`${video.videoWidth} / ${video.videoHeight}`)
      }

      void video.play()
    }

    video.addEventListener('loadedmetadata', handleMetadata)

    return () => {
      video.removeEventListener('loadedmetadata', handleMetadata)
      video.pause()
      video.srcObject = null
    }
  }, [stream])

  useEffect(() => {
    if (!stream) {
      clearDetectionCanvas(canvasRef.current)
      onStatusChange({
        detector: 'idle',
        classifier: 'idle',
        error: undefined,
      })
      return undefined
    }

    let frameId = 0
    let cancelled = false
    let isDetecting = false
    let detectorReady = false
    let classifierReady = false
    let lastClassifierAt = 0
    let lastClassifications: ClassPrediction[] = []

    const detectFrame = async () => {
      if (cancelled) {
        return
      }

      const video = videoRef.current
      const canvas = canvasRef.current
      const size = stageSizeRef.current
      const canDetect =
        video &&
        canvas &&
        video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
        video.videoWidth > 0 &&
        video.videoHeight > 0 &&
        size.width > 0 &&
        size.height > 0

      if (canDetect && !isDetecting) {
        isDetecting = true
        const startedAt = performance.now()

        try {
          if (!detectorReady) {
            onStatusChange({
              detector: 'loading',
              error: undefined,
            })
          }

          const detector = await loadDetector()
          detectorReady = true
          onStatusChange({
            detector: 'ready',
            backend: detector.backend,
            error: undefined,
          })

          const currentOptions = optionsRef.current
          const objects = await detector.model.detect(
            video,
            currentOptions.maxDetections,
            currentOptions.scoreThreshold,
          )

          if (currentOptions.includeClassification) {
            const now = performance.now()

            if (now - lastClassifierAt > 1200 || lastClassifications.length === 0) {
              if (!classifierReady) {
                onStatusChange({
                  classifier: 'loading',
                  error: undefined,
                })
              }

              const classifier = await loadClassifier()
              classifierReady = true
              onStatusChange({
                classifier: 'ready',
                backend: classifier.backend,
                error: undefined,
              })

              lastClassifications = normalizeClassifications(
                await classifier.model.classify(video, 5),
              )
              lastClassifierAt = performance.now()
            }
          } else {
            lastClassifications = []
            onStatusChange({
              classifier: 'idle',
            })
          }

          drawDetections(canvas, objects, {
            sourceWidth: video.videoWidth,
            sourceHeight: video.videoHeight,
            displayWidth: size.width,
            displayHeight: size.height,
          })

          onResult({
            source: 'camera',
            objects,
            classifications: lastClassifications,
            inferenceMs: performance.now() - startedAt,
            detectedAt: new Date().toISOString(),
            frameSize: {
              width: video.videoWidth,
              height: video.videoHeight,
            },
          })
        } catch (caughtError) {
          onStatusChange({
            detector: 'error',
            error: getErrorMessage(caughtError),
          })
        } finally {
          isDetecting = false
        }
      }

      frameId = window.requestAnimationFrame(detectFrame)
    }

    frameId = window.requestAnimationFrame(detectFrame)

    const canvas = canvasRef.current

    return () => {
      cancelled = true
      window.cancelAnimationFrame(frameId)
      clearDetectionCanvas(canvas)
    }
  }, [onResult, onStatusChange, stream])

  return (
    <article className="detector-panel">
      <div className="panel-toolbar">
        <div className="toolbar-title">
          <h2>Live camera</h2>
          <p>{isActive ? 'Scanning frames' : 'Camera stopped'}</p>
        </div>
        <div className="toolbar-actions">
          {isStarting ? (
            <span className="loading-inline">
              <LoaderCircle className="spin" size={17} aria-hidden="true" />
              Starting
            </span>
          ) : null}
          {isActive ? (
            <button type="button" className="secondary-button" onClick={stopCamera}>
              <Square size={17} aria-hidden="true" />
              Stop
            </button>
          ) : (
            <button
              type="button"
              className="primary-button"
              disabled={isStarting}
              onClick={() => void startCamera()}
            >
              <Play size={17} aria-hidden="true" />
              Start
            </button>
          )}
        </div>
      </div>

      <div ref={stageRef} className="vision-stage" style={{ aspectRatio }}>
        {isActive ? (
          <video ref={videoRef} muted playsInline aria-label="Live camera feed" />
        ) : (
          <div className="stage-placeholder">
            <Camera size={46} aria-hidden="true" />
            <h2>Camera is off</h2>
            <p>Start a local camera feed to run object detection.</p>
          </div>
        )}
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>

      {cameraError ? (
        <p className="inline-alert">
          <AlertTriangle size={18} aria-hidden="true" />
          {cameraError}
        </p>
      ) : null}
    </article>
  )
}
