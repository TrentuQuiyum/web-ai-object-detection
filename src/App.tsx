import { useCallback, useState } from 'react'
import { ScanSearch } from 'lucide-react'
import './App.css'
import { CameraDetector } from './components/CameraDetector'
import { DetectionControls } from './components/DetectionControls'
import { ImageAnalyzer } from './components/ImageAnalyzer'
import { ModelStatusStrip } from './components/ModelStatusStrip'
import { ResultsPanel } from './components/ResultsPanel'
import type {
  DetectionOptions,
  DetectionResult,
  ModelStatus,
  SourceMode,
} from './types/detection'

const defaultOptions: DetectionOptions = {
  maxDetections: 12,
  scoreThreshold: 0.55,
  includeClassification: true,
}

const defaultStatus: ModelStatus = {
  detector: 'idle',
  classifier: 'idle',
}

function areStatusesEqual(current: ModelStatus, next: ModelStatus) {
  return (
    current.detector === next.detector &&
    current.classifier === next.classifier &&
    current.backend === next.backend &&
    current.error === next.error
  )
}

function App() {
  const [mode, setMode] = useState<SourceMode>('camera')
  const [options, setOptions] = useState<DetectionOptions>(defaultOptions)
  const [modelStatus, setModelStatus] = useState<ModelStatus>(defaultStatus)
  const [result, setResult] = useState<DetectionResult | null>(null)

  const handleModeChange = useCallback((nextMode: SourceMode) => {
    setMode(nextMode)
    setResult(null)
    setModelStatus(defaultStatus)
  }, [])

  const handleStatusChange = useCallback((partialStatus: Partial<ModelStatus>) => {
    setModelStatus((current) => {
      const next = { ...current, ...partialStatus }
      return areStatusesEqual(current, next) ? current : next
    })
  }, [])

  const handleResult = useCallback((nextResult: DetectionResult) => {
    setResult(nextResult)
  }, [])

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <ScanSearch size={28} strokeWidth={2.2} />
          </div>
          <div>
            <p className="eyebrow">Browser AI Vision</p>
            <h1>Object Lens</h1>
          </div>
        </div>
        <ModelStatusStrip status={modelStatus} />
      </header>

      <main className="app-layout">
        <DetectionControls
          mode={mode}
          options={options}
          onModeChange={handleModeChange}
          onOptionsChange={setOptions}
        />

        <section className="stage-column" aria-label="Object detection workspace">
          {mode === 'camera' ? (
            <CameraDetector
              options={options}
              onResult={handleResult}
              onStatusChange={handleStatusChange}
            />
          ) : (
            <ImageAnalyzer
              options={options}
              onResult={handleResult}
              onStatusChange={handleStatusChange}
            />
          )}
        </section>

        <ResultsPanel result={result} />
      </main>

      <footer className="app-footer">
        Runs locally in your browser. Labels are confidence estimates from the
        loaded AI models.
      </footer>
    </div>
  )
}

export default App
