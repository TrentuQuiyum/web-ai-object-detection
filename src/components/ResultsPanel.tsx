import { Clock3, Crosshair, ListChecks, ScanSearch, Target } from 'lucide-react'
import { buildPrimaryIdentity, summarizeObjects } from '../services/analysis'
import type { DetectionResult } from '../types/detection'
import { formatConfidence, formatMilliseconds, toTitleCase } from '../lib/format'

interface ResultsPanelProps {
  result: DetectionResult | null
}

export function ResultsPanel({ result }: ResultsPanelProps) {
  const primary = buildPrimaryIdentity(result)
  const summaries = result ? summarizeObjects(result.objects) : []

  return (
    <aside className="results-panel" aria-label="Detection results">
      <section className="primary-result">
        <span>Primary answer</span>
        <h2>{primary.label}</h2>
        <p>
          {primary.kind === 'none'
            ? primary.detail
            : `${formatConfidence(primary.confidence)} confidence. ${primary.detail}`}
        </p>
      </section>

      {result ? (
        <>
          <div className="metric-grid">
            <div className="metric">
              <span>Objects</span>
              <strong>{result.objects.length}</strong>
            </div>
            <div className="metric">
              <span>Inference</span>
              <strong>{formatMilliseconds(result.inferenceMs)}</strong>
            </div>
            <div className="metric">
              <span>Source</span>
              <strong>{result.source}</strong>
            </div>
            <div className="metric">
              <span>Frame</span>
              <strong>
                {result.frameSize.width}x{result.frameSize.height}
              </strong>
            </div>
          </div>

          <section className="result-section">
            <h3>
              <Crosshair size={17} aria-hidden="true" />
              Detected objects
            </h3>
            {summaries.length > 0 ? (
              <ul className="result-list">
                {summaries.map((summary) => (
                  <li className="result-item" key={summary.label}>
                    <div>
                      <strong>{toTitleCase(summary.label)}</strong>
                      <span>
                        {summary.count} {summary.count === 1 ? 'match' : 'matches'}
                      </span>
                    </div>
                    <span>{formatConfidence(summary.highestScore)}</span>
                    <meter value={summary.highestScore} max="1" />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="empty-results">
                <Target size={34} aria-hidden="true" />
                <h2>No confident boxes</h2>
                <p>Lower the confidence setting or try a clearer object.</p>
              </div>
            )}
          </section>

          {result.classifications.length > 0 ? (
            <section className="result-section">
              <h3>
                <ListChecks size={17} aria-hidden="true" />
                Specific guesses
              </h3>
              <ul className="result-list">
                {result.classifications.map((classification) => (
                  <li className="result-item" key={classification.label}>
                    <strong>{toTitleCase(classification.label)}</strong>
                    <span>{formatConfidence(classification.probability)}</span>
                    <meter value={classification.probability} max="1" />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="result-section">
            <h3>
              <Clock3 size={17} aria-hidden="true" />
              Last run
            </h3>
            <p className="control-note">
              {new Intl.DateTimeFormat(undefined, {
                hour: 'numeric',
                minute: 'numeric',
                second: 'numeric',
              }).format(new Date(result.detectedAt))}
            </p>
          </section>
        </>
      ) : (
        <div className="empty-results">
          <ScanSearch size={42} aria-hidden="true" />
          <h2>No analysis yet</h2>
          <p>Start the camera or choose an image to inspect.</p>
        </div>
      )}
    </aside>
  )
}
