import React from 'react'

function fmt(val, decimals = 4) {
  if (val === null || val === undefined) return <span style={{ color: 'var(--text-3)' }}>—</span>
  return Number(val).toFixed(decimals)
}

function fmtLR(val) {
  if (val === null || val === undefined) return <span style={{ color: 'var(--text-3)' }}>—</span>
  return Number(val).toExponential(2)
}

export default function MetricsTable({ runLogs }) {
  if (!runLogs || runLogs.length === 0) {
    return <div className="no-data">No epoch logs recorded yet.</div>
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="data-table">
        <thead>
          <tr>
            <th>Epoch</th>
            <th>Train Loss</th>
            <th>Val Loss</th>
            <th>Train Acc</th>
            <th>Val Acc</th>
            <th>Learning Rate</th>
            <th>Timestamp</th>
          </tr>
        </thead>
        <tbody>
          {runLogs.map(log => (
            <tr key={log.id}>
              <td>
                <span style={{ fontWeight: 700, color: 'var(--text-1)' }}>{log.epoch}</span>
              </td>
              <td className="td-mono" style={{ color: 'var(--accent)' }}>{fmt(log.train_loss)}</td>
              <td className="td-mono" style={{ color: 'var(--green)' }}>{fmt(log.val_loss)}</td>
              <td className="td-mono">{fmt(log.train_accuracy)}</td>
              <td className="td-mono">{fmt(log.val_accuracy)}</td>
              <td className="td-mono" style={{ color: 'var(--yellow)' }}>{fmtLR(log.learning_rate)}</td>
              <td style={{ fontSize: 11, color: 'var(--text-3)' }}>
                {new Date(log.timestamp).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
