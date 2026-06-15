import aiosqlite
from typing import Optional, List, Dict, Any
from db.database import DB_PATH
from datetime import datetime


async def create_experiment(
    name: str,
    model_name: str,
    base_model: str,
    dataset: str,
    description: str = "",
    tags: str = "",
) -> int:
    async with aiosqlite.connect(DB_PATH) as db:
        cursor = await db.execute(
            """
            INSERT INTO experiments (name, model_name, base_model, dataset, description, tags, created_at, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (name, model_name, base_model, dataset, description, tags, datetime.utcnow().isoformat(), "training"),
        )
        await db.commit()
        return cursor.lastrowid


async def log_epoch(
    experiment_id: int,
    epoch: int,
    train_loss: Optional[float] = None,
    val_loss: Optional[float] = None,
    train_acc: Optional[float] = None,
    val_acc: Optional[float] = None,
    lr: Optional[float] = None,
) -> int:
    async with aiosqlite.connect(DB_PATH) as db:
        cursor = await db.execute(
            """
            INSERT INTO run_logs (experiment_id, epoch, train_loss, val_loss, train_accuracy, val_accuracy, learning_rate, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (experiment_id, epoch, train_loss, val_loss, train_acc, val_acc, lr, datetime.utcnow().isoformat()),
        )
        await db.commit()
        return cursor.lastrowid


async def log_sample_output(
    experiment_id: int,
    prompt: str,
    expected: str,
    actual: str,
    score: float = 0.0,
) -> int:
    async with aiosqlite.connect(DB_PATH) as db:
        cursor = await db.execute(
            """
            INSERT INTO sample_outputs (experiment_id, prompt, expected, actual, score, logged_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (experiment_id, prompt, expected, actual, score, datetime.utcnow().isoformat()),
        )
        await db.commit()
        return cursor.lastrowid


async def set_hyperparameters(experiment_id: int, params_dict: Dict[str, Any]) -> None:
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("DELETE FROM hyperparameters WHERE experiment_id = ?", (experiment_id,))
        for key, value in params_dict.items():
            await db.execute(
                "INSERT INTO hyperparameters (experiment_id, key, value) VALUES (?, ?, ?)",
                (experiment_id, key, str(value)),
            )
        await db.commit()


async def get_experiment(experiment_id: int) -> Optional[Dict[str, Any]]:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        async with db.execute("SELECT * FROM experiments WHERE id = ?", (experiment_id,)) as cur:
            row = await cur.fetchone()
        if not row:
            return None
        experiment = dict(row)

        async with db.execute(
            "SELECT * FROM run_logs WHERE experiment_id = ? ORDER BY epoch ASC", (experiment_id,)
        ) as cur:
            experiment["run_logs"] = [dict(r) for r in await cur.fetchall()]

        async with db.execute(
            "SELECT * FROM sample_outputs WHERE experiment_id = ? ORDER BY logged_at ASC", (experiment_id,)
        ) as cur:
            experiment["sample_outputs"] = [dict(r) for r in await cur.fetchall()]

        async with db.execute(
            "SELECT * FROM hyperparameters WHERE experiment_id = ?", (experiment_id,)
        ) as cur:
            experiment["hyperparameters"] = [dict(r) for r in await cur.fetchall()]

        return experiment


async def list_experiments() -> List[Dict[str, Any]]:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        async with db.execute("SELECT * FROM experiments ORDER BY created_at DESC") as cur:
            rows = await cur.fetchall()
        return [dict(r) for r in rows]


async def delete_experiment(experiment_id: int) -> bool:
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("PRAGMA foreign_keys = ON")
        cursor = await db.execute("DELETE FROM experiments WHERE id = ?", (experiment_id,))
        await db.commit()
        return cursor.rowcount > 0


async def compare_experiments(ids: List[int]) -> Dict[str, Any]:
    result = {}
    for exp_id in ids:
        exp = await get_experiment(exp_id)
        if exp:
            result[str(exp_id)] = {
                "name": exp["name"],
                "model_name": exp["model_name"],
                "base_model": exp["base_model"],
                "dataset": exp["dataset"],
                "status": exp["status"],
                "tags": exp["tags"],
                "run_logs": exp["run_logs"],
                "hyperparameters": exp["hyperparameters"],
                "best_val_loss": min(
                    (r["val_loss"] for r in exp["run_logs"] if r["val_loss"] is not None),
                    default=None,
                ),
                "best_val_accuracy": max(
                    (r["val_accuracy"] for r in exp["run_logs"] if r["val_accuracy"] is not None),
                    default=None,
                ),
                "total_epochs": len(exp["run_logs"]),
            }
    return result
