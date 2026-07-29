import { AlertTriangle, CheckCircle2, Cpu, LoaderCircle, MinusCircle } from 'lucide-react'
import type { ModelLoadState, ModelStatus } from '../types/detection'

interface ModelStatusStripProps {
  status: ModelStatus
}

const stateLabels: Record<ModelLoadState, string> = {
  idle: 'Idle',
  loading: 'Loading',
  ready: 'Ready',
  error: 'Error',
}

function StateIcon({ state }: { state: ModelLoadState }) {
  if (state === 'loading') {
    return <LoaderCircle className="spin" size={15} aria-hidden="true" />
  }

  if (state === 'ready') {
    return <CheckCircle2 size={15} aria-hidden="true" />
  }

  if (state === 'error') {
    return <AlertTriangle size={15} aria-hidden="true" />
  }

  return <MinusCircle size={15} aria-hidden="true" />
}

export function ModelStatusStrip({ status }: ModelStatusStripProps) {
  return (
    <div className="model-status" aria-label="Model loading status">
      <span className={`model-pill ${status.detector}`}>
        <StateIcon state={status.detector} />
        Detector {stateLabels[status.detector]}
      </span>
      <span className={`model-pill ${status.classifier}`}>
        <StateIcon state={status.classifier} />
        Classifier {stateLabels[status.classifier]}
      </span>
      {status.backend ? (
        <span className="model-pill backend">
          <Cpu size={15} aria-hidden="true" />
          {status.backend.toUpperCase()}
        </span>
      ) : null}
      {status.error ? (
        <span className="model-pill status-error">
          <AlertTriangle size={15} aria-hidden="true" />
          {status.error}
        </span>
      ) : null}
    </div>
  )
}
