import React, { useState } from 'react'
import LossCurve from './LossCurve.jsx'
import MetricsTable from './MetricsTable.jsx'
import axios from 'axios'

const API = 'http://localhost:8000'

const STATUS_CLASS = {
  complete: 'badge-complete',
  training: 'badge-training',
  failed:   'badge-failed',
}

function ScoreBar({ score }) {
  const pct = Math.round((score || 0) * 100)
  const color = score >= 0.85 ? 'var(--green)' : score >= 0.6 ? 'var(--yellow)' : 'var(--red)'
  return (
    <div className="score-bar-wrap">
      <div className="score-bar">
        <div className="score-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="score-value" style={{ color }}>{pct}%</span>
    </div>
  )
}

export default function ExperimentDetail({ experiment, onDeleted, allExperiments, onCompare }) {
  const [compareOpen, setCompareOpen] = useState(false)
  const [compareIds, setCompareIds] = useState([])
  const [compareData, setCompareData] = useState(null)
  const [loadingCompare, setLoadingCompare] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')

  if (!experiment) return null

  const handleDelete = async () => {
    if (!window.confirm(`Delete experiment "${experiment.name}"? This cannot be undone.`)) return
    await axios.delete(`${API}/experiments/${experiment.id}`)
    onDeleted(experiment.id)
  }

  const toggleCompareId = (id) => {
    setCompareIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  const runCompare = async () => {
    const ids = [experiment.id, ...compareIds.filter(i => i !== experiment.id)]
    if (ids.length < 2) { alert('Select at least one other experiment to compare.'); return }
    setLoadingCompare(true)
    try {
      const { data } = await axios.get(`${API}/experiments/compare?ids=${ids.join(',')}`)
      setCompareData(data)
      setCompareOpen(false)
      setActiveTab('compare')
    } finally {
      setLoadingCompare(false)
    }
  }

  const tags = experiment.tags ? experiment.tags.split(',').map(t => t.trim()).filter(Boolean) : []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      {/* Header */}
      <div className="detail-header">
        <div className="detail-header-top">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
              <h2 className="detail-title">{experiment.name}</h2>
              <span className={`badge ${STATUS_CLASS[experiment.status] || 'badge-training'}`}>
                <span className="badge-dot" />{experiment.status}
              </span>
            </div>
            {experiment.description && (
              <p style={{ fontSize: 13, color: 'var(--text-3)', maxWidth: 600 }}>
                {experiment.description}
              </p>
            )}
          </div>
          <div className="detail-actions">
            <button
              className={`btn-icon${activeTab === 'compare' ? ' active' : ''}`}
              onClick={() => {
                if (activeTab === 'compare') { setActiveTab('overview'); setCompareData(null) }
                else setCompareOpen(true)
              }}
            >
              ⇄ Compare
            </button>
            <button className="btn-icon btn-danger" onClick={handleDelete}>
              🗑 Delete
            </button>
          </div>
        </div>

        <div className="detail-meta-row">
          <div className="meta-item">
            <span className="meta-label">Model</span>
            <span className="meta-value">{experiment.model_name}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Base Model</span>
            <span className="meta-value">{experiment.base_model}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Dataset</span>
            <span className="meta-value">{experiment.dataset}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Created</span>
            <span className="meta-value">{new Date(experiment.created_at).toLocaleDateString()}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Epochs</span>
            <span className="meta-value">{experiment.run_logs?.length ?? 0}</span>
          </div>
        </div>

        {tags.length > 0 && (
          <div className="tags-row">
            {tags.map(t => <span key={t} className="tag">{t}</span>)}
          </div>
        )}
      </div>

      {/* Compare modal */}
      {compareOpen && (
        <div className="modal-backdrop" onClick={() => setCompareOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">⇄ Compare Experiments</span>
              <button className="btn-close" onClick={() => setCompareOpen(false)}>×</button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 4 }}>
                Currently viewing: <strong style={{ color: 'var(--accent)' }}>{experiment.name}</strong>
              </p>
              <div className="compare-select-list">
                {allExperiments.filter(e => e.id !== experiment.id).map(e => (
                  <div
                    key={e.id}
                    className={`compare-select-item${compareIds.includes(e.id) ? ' selected' : ''}`}
                    onClick={() => toggleCompareId(e.id)}
                  >
                    <input
                      type="checkbox"
                      checked={compareIds.includes(e.id)}
                      onChange={() => toggleCompareId(e.id)}
                      onClick={ev => ev.stopPropagation()}
                    />
                    <div>
                      <div className="compare-select-item-name">{e.name}</div>
                      <div className="compare-select-item-meta">{e.base_model} · {e.dataset}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setCompareOpen(false)}>Cancel</button>
              <button
                className="btn-primary"
                onClick={runCompare}
                disabled={compareIds.length === 0 || loadingCompare}
              >
                {loadingCompare ? 'Loading…' : 'Compare Selected'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="detail-content">
        {activeTab === 'compare' && compareData ? (
          <>
            {/* Compare chart */}
            <div className="section-card">
              <div className="section-card-header">
                <span className="section-card-title">📊 Loss Curve Comparison</span>
                <button
                  className="btn-icon"
                  style={{ fontSize: 12 }}
                  onClick={() => { setActiveTab('overview'); setCompareData(null); setCompareIds([]) }}
                >
                  ← Back to Detail
                </button>
              </div>
              <div className="section-card-body">
                <div className="chart-container">
                  <LossCurve compareData={compareData} />
                </div>
              </div>
            </div>

            {/* Compare stats */}
            <div className="section-card">
              <div className="section-card-header">
                <span className="section-card-title">🏆 Side-by-Side Stats</span>
              </div>
              <div className="compare-stats-grid">
                {Object.entries(compareData).map(([id, exp]) => (
                  <div key={id} className="compare-stat-card">
                    <div className="compare-stat-name" title={exp.name}>{exp.name}</div>
                    <div className="compare-stat-row">
                      <span className="compare-stat-label">Best Val Loss</span>
                      <span className="compare-stat-val" style={{ color: 'var(--green)' }}>
                        {exp.best_val_loss != null ? exp.best_val_loss.toFixed(4) : '—'}
                      </span>
                    </div>
                    <div className="compare-stat-row">
                      <span className="compare-stat-label">Best Val Acc</span>
                      <span className="compare-stat-val" style={{ color: 'var(--accent)' }}>
                        {exp.best_val_accuracy != null ? (exp.best_val_accuracy * 100).toFixed(1) + '%' : '—'}
                      </span>
                    </div>
                    <div className="compare-stat-row">
                      <span className="compare-stat-label">Epochs</span>
                      <span className="compare-stat-val">{exp.total_epochs}</span>
                    </div>
                    <div className="compare-stat-row">
                      <span className="compare-stat-label">Status</span>
                      <span className="compare-stat-val">{exp.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Loss Curve */}
            <div className="section-card">
              <div className="section-card-header">
                <span className="section-card-title">📉 Loss Curves</span>
                <span className="info-chip">
                  {experiment.run_logs?.length ?? 0} epochs
                </span>
              </div>
              <div className="section-card-body">
                <div className="chart-container">
                  <LossCurve runLogs={experiment.run_logs} />
                </div>
              </div>
            </div>

            {/* Metrics Table */}
            <div className="section-card">
              <div className="section-card-header">
                <span className="section-card-title">📋 Per-Epoch Metrics</span>
              </div>
              <MetricsTable runLogs={experiment.run_logs} />
            </div>

            {/* Hyperparameters */}
            {experiment.hyperparameters?.length > 0 && (
              <div className="section-card">
                <div className="section-card-header">
                  <span className="section-card-title">⚙️ Hyperparameters</span>
                  <span className="info-chip">{experiment.hyperparameters.length} params</span>
                </div>
                <div className="hyperparam-grid">
                  {experiment.hyperparameters.map(hp => (
                    <div key={hp.id} className="hyperparam-item">
                      <div className="hyperparam-key">{hp.key}</div>
                      <div className="hyperparam-value">{hp.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sample Outputs */}
            <div className="section-card">
              <div className="section-card-header">
                <span className="section-card-title">💬 Sample Outputs</span>
                <span className="info-chip">{experiment.sample_outputs?.length ?? 0} samples</span>
              </div>
              {!experiment.sample_outputs?.length ? (
                <div className="no-data">No sample outputs logged yet.</div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Prompt</th>
                        <th>Expected</th>
                        <th>Actual</th>
                        <th style={{ width: 140 }}>Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {experiment.sample_outputs.map(s => (
                        <tr key={s.id}>
                          <td><div className="sample-text">{s.prompt}</div></td>
                          <td><div className="sample-text" style={{ color: 'var(--text-3)' }}>{s.expected}</div></td>
                          <td><div className="sample-text" style={{ color: 'var(--text-1)' }}>{s.actual}</div></td>
                          <td><ScoreBar score={s.score} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
