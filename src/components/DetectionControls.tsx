import { Camera, Gauge, ImagePlus, ListChecks, SlidersHorizontal } from 'lucide-react'
import type { DetectionOptions, SourceMode } from '../types/detection'

interface DetectionControlsProps {
  mode: SourceMode
  options: DetectionOptions
  onModeChange: (mode: SourceMode) => void
  onOptionsChange: (options: DetectionOptions) => void
}

export function DetectionControls({
  mode,
  options,
  onModeChange,
  onOptionsChange,
}: DetectionControlsProps) {
  const confidencePercent = Math.round(options.scoreThreshold * 100)

  return (
    <aside className="control-panel" aria-label="Detection controls">
      <div className="panel-heading">
        <SlidersHorizontal size={19} aria-hidden="true" />
        Detection setup
      </div>

      <div className="source-switch" aria-label="Input source">
        <button
          type="button"
          aria-pressed={mode === 'camera'}
          onClick={() => onModeChange('camera')}
          title="Use live camera"
        >
          <Camera size={17} aria-hidden="true" />
          Camera
        </button>
        <button
          type="button"
          aria-pressed={mode === 'image'}
          onClick={() => onModeChange('image')}
          title="Upload an image"
        >
          <ImagePlus size={17} aria-hidden="true" />
          Image
        </button>
      </div>

      <div className="control-group">
        <label className="control-row">
          <span className="control-label">
            <span>
              <Gauge size={16} aria-hidden="true" />
              Confidence
            </span>
            <strong>{confidencePercent}%</strong>
          </span>
          <input
            type="range"
            min="20"
            max="90"
            step="5"
            value={confidencePercent}
            onChange={(event) =>
              onOptionsChange({
                ...options,
                scoreThreshold: Number(event.currentTarget.value) / 100,
              })
            }
            aria-label="Confidence threshold"
          />
        </label>

        <label className="number-row">
          <span>
            <ListChecks size={16} aria-hidden="true" />
            Max objects
          </span>
          <input
            type="number"
            min="1"
            max="20"
            value={options.maxDetections}
            onChange={(event) =>
              onOptionsChange({
                ...options,
                maxDetections: Number(event.currentTarget.value),
              })
            }
            aria-label="Maximum objects"
          />
        </label>

        <label className="toggle-row">
          <input
            type="checkbox"
            checked={options.includeClassification}
            onChange={(event) =>
              onOptionsChange({
                ...options,
                includeClassification: event.currentTarget.checked,
              })
            }
          />
          <span className="toggle-label">Specific classifier</span>
        </label>
      </div>

      <p className="control-note">
        Higher confidence reduces noisy labels. Specific classification can add
        finer guesses when the object detector is broad.
      </p>
    </aside>
  )
}
