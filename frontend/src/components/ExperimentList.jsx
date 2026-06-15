import React from 'react'

const STATUS_CLASS = {
  complete: 'badge-complete',
  training: 'badge-training',
  failed:   'badge-failed',
}

export default function ExperimentList({ experiments, selectedId, onSelect, onNew }) {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span className="logo-icon">🧪</span>
          <h1>
            Fine-Tune Tracker
            <span>Loss Curves · Eval Metrics</span>
          </h1>
        </div>
        <button className="btn-new" onClick={onNew}>
          <span>＋</span> New Experiment
        </button>
      </div>

      <div className="sidebar-section-label">Experiments ({experiments.length})</div>

      <div className="experiment-list-scroll">
        {experiments.length === 0 && (
          <div style={{ padding: '20px 16px', color: 'var(--text-3)', fontSize: 13 }}>
            No experiments yet. Create one to get started.
          </div>
        )}
        {experiments.map(exp => (
          <div
            key={exp.id}
            className={`exp-item${selectedId === exp.id ? ' active' : ''}`}
            onClick={() => onSelect(exp.id)}
          >
            <div className="exp-item-name">{exp.name}</div>
            <div className="exp-item-meta">
              <span className="exp-item-model">{exp.base_model}</span>
              <span className={`badge ${STATUS_CLASS[exp.status] || 'badge-training'}`}>
                <span className="badge-dot" />
                {exp.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
