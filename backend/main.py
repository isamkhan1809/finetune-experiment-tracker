import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from typing import List, Optional

from db.database import create_tables
from db.models import (
    ExperimentCreate,
    RunLogCreate,
    SampleOutputCreate,
    HyperparametersSet,
)
from tracker.experiment import (
    create_experiment,
    log_epoch,
    log_sample_output,
    set_hyperparameters,
    get_experiment,
    list_experiments,
    delete_experiment,
    compare_experiments,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await create_tables()
    yield


app = FastAPI(title="Fine-Tune Experiment Tracker", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/experiments", status_code=201)
async def api_create_experiment(body: ExperimentCreate):
    exp_id = await create_experiment(
        name=body.name,
        model_name=body.model_name,
        base_model=body.base_model,
        dataset=body.dataset,
        description=body.description or "",
        tags=body.tags or "",
    )
    experiment = await get_experiment(exp_id)
    return experiment


@app.get("/experiments")
async def api_list_experiments():
    return await list_experiments()


@app.get("/experiments/compare")
async def api_compare_experiments(ids: str = Query(..., description="Comma-separated experiment IDs")):
    try:
        id_list = [int(i.strip()) for i in ids.split(",") if i.strip()]
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid experiment IDs")
    if not id_list:
        raise HTTPException(status_code=400, detail="No experiment IDs provided")
    return await compare_experiments(id_list)


@app.get("/experiments/{experiment_id}")
async def api_get_experiment(experiment_id: int):
    experiment = await get_experiment(experiment_id)
    if not experiment:
        raise HTTPException(status_code=404, detail="Experiment not found")
    return experiment


@app.post("/experiments/{experiment_id}/log", status_code=201)
async def api_log_epoch(experiment_id: int, body: RunLogCreate):
    experiment = await get_experiment(experiment_id)
    if not experiment:
        raise HTTPException(status_code=404, detail="Experiment not found")
    log_id = await log_epoch(
        experiment_id=experiment_id,
        epoch=body.epoch,
        train_loss=body.train_loss,
        val_loss=body.val_loss,
        train_acc=body.train_accuracy,
        val_acc=body.val_accuracy,
        lr=body.learning_rate,
    )
    return {"id": log_id, "experiment_id": experiment_id, "epoch": body.epoch}


@app.post("/experiments/{experiment_id}/samples", status_code=201)
async def api_log_sample_output(experiment_id: int, body: SampleOutputCreate):
    experiment = await get_experiment(experiment_id)
    if not experiment:
        raise HTTPException(status_code=404, detail="Experiment not found")
    sample_id = await log_sample_output(
        experiment_id=experiment_id,
        prompt=body.prompt,
        expected=body.expected,
        actual=body.actual,
        score=body.score or 0.0,
    )
    return {"id": sample_id, "experiment_id": experiment_id}


@app.post("/experiments/{experiment_id}/hyperparams", status_code=201)
async def api_set_hyperparameters(experiment_id: int, body: HyperparametersSet):
    experiment = await get_experiment(experiment_id)
    if not experiment:
        raise HTTPException(status_code=404, detail="Experiment not found")
    await set_hyperparameters(experiment_id=experiment_id, params_dict=body.params)
    return {"experiment_id": experiment_id, "params": body.params}


@app.delete("/experiments/{experiment_id}")
async def api_delete_experiment(experiment_id: int):
    deleted = await delete_experiment(experiment_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Experiment not found")
    return {"deleted": True, "experiment_id": experiment_id}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
