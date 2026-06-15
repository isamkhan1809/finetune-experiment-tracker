import React from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const CHART_COLORS = [
  { train: '#6c63ff', val: '#22c55e' },
  { train: '#f59e0b', val: '#3b82f6' },
  { train: '#ef4444', val: '#a855f7' },
  { train: '#06b6d4', val: '#f97316' },
]

export default function LossCurve({ runLogs, compareData = null }) {
  if (compareData) {
    // Multi-experiment overlay
    const allKeys = Object.keys(compareData)
    const maxEpochs = Math.max(...allKeys.map(k => compareData[k].run_logs.length))
    const labels = Array.from({ length: maxEpochs }, (_, i) => `Epoch ${i + 1}`)

    const datasets = []
    allKeys.forEach((key, idx) => {
      const color = CHART_COLORS[idx % CHART_COLORS.length]
      const logs = compareData[key].run_logs
      const name = compareData[key].name

      datasets.push({
        label: `${name} — Train Loss`,
        data: logs.map(l => l.train_loss),
        borderColor: color.train,
        backgroundColor: color.train + '20',
        borderWidth: 2,
        pointRadius: 3,
        tension: 0.3,
        fill: false,
      })
      datasets.push({
        label: `${name} — Val Loss`,
        data: logs.map(l => l.val_loss),
        borderColor: color.val,
        backgroundColor: color.val + '20',
        borderWidth: 2,
        pointRadius: 3,
        tension: 0.3,
        borderDash: [5, 3],
        fill: false,
      })
    })

    const data = { labels, datasets }
    return <Line data={data} options={chartOptions('Loss Comparison')} />
  }

  if (!runLogs || runLogs.length === 0) {
    return <div className="no-data">No epoch logs yet.</div>
  }

  const labels = runLogs.map(r => `Epoch ${r.epoch}`)
  const data = {
    labels,
    datasets: [
      {
        label: 'Train Loss',
        data: runLogs.map(r => r.train_loss),
        borderColor: '#6c63ff',
        backgroundColor: 'rgba(108,99,255,0.1)',
        borderWidth: 2.5,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.3,
        fill: true,
      },
      {
        label: 'Val Loss',
        data: runLogs.map(r => r.val_loss),
        borderColor: '#22c55e',
        backgroundColor: 'rgba(34,197,94,0.08)',
        borderWidth: 2.5,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.3,
        borderDash: [6, 3],
        fill: false,
      },
    ],
  }

  return <Line data={data} options={chartOptions('Loss')} />
}

function chartOptions(yLabel) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#94a3b8',
          boxWidth: 14,
          padding: 16,
          font: { size: 12 },
        },
      },
      tooltip: {
        backgroundColor: '#1a1d27',
        borderColor: '#2e3147',
        borderWidth: 1,
        titleColor: '#f1f5f9',
        bodyColor: '#94a3b8',
        callbacks: {
          label: ctx => ` ${ctx.dataset.label}: ${ctx.parsed.y?.toFixed(4) ?? 'N/A'}`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: '#2e3147' },
        ticks: { color: '#64748b', font: { size: 11 } },
      },
      y: {
        grid: { color: '#2e3147' },
        ticks: { color: '#64748b', font: { size: 11 } },
        title: { display: true, text: yLabel, color: '#64748b', font: { size: 11 } },
      },
    },
  }
}
