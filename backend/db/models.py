from pydantic import BaseModel
from typing import Optional, List


class ExperimentCreate(BaseModel):
    name: str
    model_name: str
    base_model: str
    dataset: str
    description: Optional[str] = ""
    tags: Optional[str] = ""


class ExperimentUpdate(BaseModel):
    status: Optional[str] = None
    description: Optional[str] = None
    tags: Optional[str] = None


class RunLogCreate(BaseModel):
    epoch: int
    train_loss: Optional[float] = None
    val_loss: Optional[float] = None
    train_accuracy: Optional[float] = None
    val_accuracy: Optional[float] = None
    learning_rate: Optional[float] = None


class SampleOutputCreate(BaseModel):
    prompt: str
    expected: str
    actual: str
    score: Optional[float] = 0.0


class HyperparametersSet(BaseModel):
    params: dict


class ExperimentSummary(BaseModel):
    id: int
    name: str
    model_name: str
    base_model: str
    dataset: str
    description: Optional[str]
    created_at: str
    status: str
    tags: Optional[str]


class RunLog(BaseModel):
    id: int
    experiment_id: int
    epoch: int
    train_loss: Optional[float]
    val_loss: Optional[float]
    train_accuracy: Optional[float]
    val_accuracy: Optional[float]
    learning_rate: Optional[float]
    timestamp: str


class SampleOutput(BaseModel):
    id: int
    experiment_id: int
    prompt: str
    expected: str
    actual: str
    score: float
    logged_at: str


class Hyperparameter(BaseModel):
    id: int
    experiment_id: int
    key: str
    value: str


class ExperimentDetail(BaseModel):
    id: int
    name: str
    model_name: str
    base_model: str
    dataset: str
    description: Optional[str]
    created_at: str
    status: str
    tags: Optional[str]
    run_logs: List[RunLog] = []
    sample_outputs: List[SampleOutput] = []
    hyperparameters: List[Hyperparameter] = []
