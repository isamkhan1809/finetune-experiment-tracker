<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=6c63ff&height=200&section=header&text=Fine-Tune%20Experiment%20Tracker&fontSize=38&fontColor=ffffff&desc=Loss%20Curves%20%7C%20Eval%20Metrics%20%7C%20Sample%20Outputs%20%7C%20Run%20Comparison&descSize=16&descAlignY=75&animation=fadeIn" width="100%" />

<br/>

<a href="https://github.com/isamkhan1809/finetune-experiment-tracker">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&pause=1000&color=6C63FF&center=true&vCenter=true&width=600&lines=Fine-Tune+Experiment+Tracker;Log+Loss+Curves+%7C+Compare+Runs;Track+What+Actually+Improved+Your+Model;FastAPI+%2B+SQLite+%2B+React+Dashboard" alt="Typing SVG" />
</a>

<br/><br/>

<img src="https://img.shields.io/badge/Python-3.11+-3776ab?style=for-the-badge&logo=python&logoColor=white" />
<img src="https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
<img src="https://img.shields.io/badge/React-18.3-61dafb?style=for-the-badge&logo=react&logoColor=black" />
<img src="https://img.shields.io/badge/SQLite-aiosqlite-003b57?style=for-the-badge&logo=sqlite&logoColor=white" />
<img src="https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge" />

</div>

---

## ✨ Features

- **📉 Loss Curves** — Interactive Chart.js line charts showing train vs. val loss over epochs
- **📊 Eval Metrics** — Per-epoch table: train/val loss, accuracy, learning rate
- **💬 Sample Outputs** — Log prompt → expected → actual with a quality score bar
- **⚙️ Hyperparameters** — Store and display all training hyperparameters per run
- **⇄ Run Comparison** — Overlay loss curves for multiple experiments side-by-side
- **🏷️ Status Badges** — Track `training`, `complete`, and `failed` runs with animated indicators
- **🗂️ Tags** — Tag experiments for quick filtering and organization
- **🌱 Seed Data** — Populated sample experiments so the dashboard is useful immediately

---

## 🗂 Project Structure

```
finetune-experiment-tracker/
├── backend/
│   ├── main.py                  # FastAPI app + all routes
│   ├── db/
│   │   ├── database.py          # SQLite/aiosqlite setup
│   │   └── models.py            # Pydantic schemas
│   ├── tracker/
│   │   └── experiment.py        # CRUD logic
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx              # Root component + layout
│       ├── App.css              # Dark-mode design system
│       └── components/
│           ├── ExperimentList.jsx    # Sidebar with status badges
│           ├── ExperimentDetail.jsx  # Full detail + compare view
│           ├── LossCurve.jsx         # Chart.js loss chart
│           └── MetricsTable.jsx      # Per-epoch metrics table
└── seed_data.py                 # Seeds 3 sample experiments
```

---

## 🚀 Installation & Usage

### 1. Clone the repo

```bash
git clone https://github.com/isamkhan1809/finetune-experiment-tracker.git
cd finetune-experiment-tracker
```

### 2. Set up the backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Seed sample data (optional but recommended)

```bash
# From the backend/ directory
python ../seed_data.py
```

### 4. Start the backend

```bash
# From the backend/ directory
uvicorn main:app --reload --port 8000
```

The API will be at `http://localhost:8000`. Interactive docs: `http://localhost:8000/docs`

### 5. Set up and start the frontend

```bash
cd ../frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/experiments` | Create a new experiment |
| `GET`  | `/experiments` | List all experiments |
| `GET`  | `/experiments/{id}` | Get full experiment detail |
| `POST` | `/experiments/{id}/log` | Log an epoch (loss, accuracy, lr) |
| `POST` | `/experiments/{id}/samples` | Log a sample output with score |
| `POST` | `/experiments/{id}/hyperparams` | Set hyperparameters |
| `GET`  | `/experiments/compare?ids=1,2,3` | Compare multiple experiments |
| `DELETE` | `/experiments/{id}` | Delete an experiment |

---

## 🔧 Logging from Your Training Script

```python
import requests

BASE = "http://localhost:8000"

# Create experiment
r = requests.post(f"{BASE}/experiments", json={
    "name": "My LoRA Run",
    "model_name": "llama3-lora-v1",
    "base_model": "meta-llama/Meta-Llama-3-8B",
    "dataset": "my-dataset",
    "description": "Testing lower LR",
    "tags": "lora,llama3"
})
exp_id = r.json()["id"]

# Set hyperparameters
requests.post(f"{BASE}/experiments/{exp_id}/hyperparams", json={
    "params": {"learning_rate": "2e-4", "lora_r": "16", "batch_size": "8"}
})

# Log per epoch (inside your training loop)
for epoch in range(num_epochs):
    # ... your training code ...
    requests.post(f"{BASE}/experiments/{exp_id}/log", json={
        "epoch": epoch + 1,
        "train_loss": train_loss,
        "val_loss": val_loss,
        "train_accuracy": train_acc,
        "val_accuracy": val_acc,
        "learning_rate": scheduler.get_last_lr()[0]
    })

# Log sample outputs
requests.post(f"{BASE}/experiments/{exp_id}/samples", json={
    "prompt": "What is LoRA?",
    "expected": "LoRA is a parameter-efficient fine-tuning method...",
    "actual": model_output,
    "score": 0.92
})
```

---

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=6c63ff&height=100&section=footer" width="100%" />

<sub>Built with FastAPI · SQLite · React · Chart.js</sub>

</div>
