import React, { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import ExperimentList from './components/ExperimentList.jsx'
import ExperimentDetail from './components/ExperimentDetail.jsx'

const API = 'http://localhost:8000'

function NewExperimentModal({ onClose, onCreate }) {
  const [form, setForm] = useState({
    name: '',
    model_name: '',
    base_model: '',
    dataset: '',
    description: '',
    tags: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async () => {
    if (!form.name || !form.model_name || !form.base_model || !form.dataset) {
      setError('Name, model name, base model, and dataset are required.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const { data } = await axios.post(`${API}/experiments`, form)
      onCreate(data)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to create experiment.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">🧪 New Experiment</span>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          {error && (
            <div style={{ color: 'var(--red)', fontSize: 13, background: 'rgba(239,68,68,0.1)', padding: '8px 12px', borderRadius: 8 }}>
              {error}
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Experiment Name *</label>
            <input className="form-input" placeholder="e.g. GPT-2 LoRA v3" value={form.name} onChange={set('name')} />
          </div>
          <div className="form-group">
            <label className="form-label">Model Name *</label>
            <input className="form-input" placeholder="e.g. gpt2-lora-v3" value={form.model_name} onChange={set('model_name')} />
          </div>
          <div className="form-group">
            <label className="form-label">Base Model *</label>
            <input className="form-input" placeholder="e.g. gpt2, meta-llama/Meta-Llama-3-8B" value={form.base_model} onChange={set('base_model')} />
          </div>
          <div className="form-group">
            <label className="form-label">Dataset *</label>
            <input className="form-input" placeholder="e.g. alpaca-cleaned-52k" value={form.dataset} onChange={set('dataset')} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" placeholder="What are you testing in this run?" value={form.description} onChange={set('description')} />
          </div>
          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input className="form-input" placeholder="e.g. lora,instruction-tuning,v3" value={form.tags} onChange={set('tags')} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Creating…' : 'Create Experiment'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [experiments, setExperiments] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [detail, setDetail] = useState(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [error, setError] = useState(null)

  const fetchList = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API}/experiments`)
      setExperiments(data)
      if (data.length > 0 && !selectedId) {
        setSelectedId(data[0].id)
      }
    } catch {
      setError('Cannot connect to backend. Make sure the FastAPI server is running on port 8000.')
    }
  }, [selectedId])

  useEffect(() => { fetchList() }, [])

  useEffect(() => {
    if (!selectedId) { setDetail(null); return }
    setLoadingDetail(true)
    axios.get(`${API}/experiments/${selectedId}`)
      .then(({ data }) => setDetail(data))
      .catch(() => setError('Failed to load experiment.'))
      .finally(() => setLoadingDetail(false))
  }, [selectedId])

  const handleCreate = (newExp) => {
    setExperiments(prev => [newExp, ...prev])
    setSelectedId(newExp.id)
    setDetail(newExp)
    setShowNew(false)
  }

  const handleDeleted = (id) => {
    setExperiments(prev => prev.filter(e => e.id !== id))
    setSelectedId(null)
    setDetail(null)
  }

  return (
    <div className="app-shell">
      <ExperimentList
        experiments={experiments}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onNew={() => setShowNew(true)}
      />

      <div className="main-area">
        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.1)',
            color: 'var(--red)',
            padding: '14px 24px',
            fontSize: 13,
            borderBottom: '1px solid rgba(239,68,68,0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: 10
          }}>
            ⚠️ {error}
            <button
              onClick={() => { setError(null); fetchList() }}
              style={{ marginLeft: 'auto', background: 'none', border: '1px solid var(--red)', color: 'var(--red)', borderRadius: 6, padding: '3px 10px', cursor: 'pointer', fontSize: 12 }}
            >
              Retry
            </button>
          </div>
        )}

        {!selectedId && !error && (
          <div className="empty-state">
            <div className="empty-icon">🧪</div>
            <h2>No experiment selected</h2>
            <p>Select an experiment from the sidebar or create a new one to start tracking your fine-tuning runs.</p>
            <button className="btn-new" style={{ width: 'auto', marginTop: 8 }} onClick={() => setShowNew(true)}>
              ＋ New Experiment
            </button>
          </div>
        )}

        {selectedId && loadingDetail && (
          <div className="loading-center">
            <div className="spinner" />
          </div>
        )}

        {selectedId && !loadingDetail && detail && (
          <ExperimentDetail
            experiment={detail}
            onDeleted={handleDeleted}
            allExperiments={experiments}
            onCompare={() => {}}
          />
        )}
      </div>

      {showNew && (
        <NewExperimentModal
          onClose={() => setShowNew(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  )
}
