"""
Seed script: populates the database with 3 sample fine-tuning experiments
so the dashboard looks populated on first launch.

Usage:
    cd backend && python ../seed_data.py
"""
import asyncio
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "backend"))

from db.database import create_tables
from tracker.experiment import (
    create_experiment,
    log_epoch,
    log_sample_output,
    set_hyperparameters,
)

import math
import random

random.seed(42)


def fake_loss_curve(epochs=10, start_loss=2.5, end_loss=0.35, noise=0.05):
    """Exponentially decaying loss with slight noise."""
    losses = []
    for i in range(epochs):
        t = i / (epochs - 1)
        loss = start_loss * math.exp(-3 * t) + end_loss + random.gauss(0, noise)
        losses.append(max(loss, end_loss))
    return losses


def fake_accuracy_curve(epochs=10, start_acc=0.35, end_acc=0.92, noise=0.02):
    losses = []
    for i in range(epochs):
        t = i / (epochs - 1)
        acc = end_acc - (end_acc - start_acc) * math.exp(-3 * t) + random.gauss(0, noise)
        losses.append(min(max(acc, 0.0), 1.0))
    return losses


EXPERIMENTS = [
    {
        "name": "GPT-2 Instruction Tuning v1",
        "model_name": "gpt2-instruction-v1",
        "base_model": "gpt2",
        "dataset": "alpaca-cleaned-52k",
        "description": "First attempt at instruction tuning GPT-2 on the cleaned Alpaca dataset.",
        "tags": "instruction-tuning,gpt2,alpaca",
        "status": "complete",
        "hyperparams": {
            "learning_rate": "5e-5",
            "batch_size": "16",
            "epochs": "10",
            "warmup_steps": "100",
            "weight_decay": "0.01",
            "optimizer": "AdamW",
            "scheduler": "cosine",
            "max_seq_length": "512",
        },
        "samples": [
            {
                "prompt": "Explain what photosynthesis is in simple terms.",
                "expected": "Photosynthesis is the process by which plants use sunlight, water, and carbon dioxide to produce food and oxygen.",
                "actual": "Photosynthesis is how plants make their own food using sunlight and water. They take in carbon dioxide and release oxygen.",
                "score": 0.88,
            },
            {
                "prompt": "Write a haiku about the ocean.",
                "expected": "Waves crash on the shore / Endless blue stretches beyond / Peace within the deep",
                "actual": "Vast blue water calls / Waves dance upon silver shore / Salt fills morning air",
                "score": 0.82,
            },
            {
                "prompt": "What is the capital of France?",
                "expected": "The capital of France is Paris.",
                "actual": "Paris is the capital city of France.",
                "score": 0.95,
            },
        ],
        "loss_params": {"start_loss": 2.8, "end_loss": 0.42, "noise": 0.06},
        "val_loss_params": {"start_loss": 2.9, "end_loss": 0.55, "noise": 0.07},
        "acc_params": {"start_acc": 0.30, "end_acc": 0.89, "noise": 0.02},
        "val_acc_params": {"start_acc": 0.28, "end_acc": 0.85, "noise": 0.025},
        "lr_start": 5e-5,
    },
    {
        "name": "GPT-2 Instruction Tuning v2 (LR Fix)",
        "model_name": "gpt2-instruction-v2",
        "base_model": "gpt2",
        "dataset": "alpaca-cleaned-52k",
        "description": "Second run with lower learning rate and cosine annealing — better generalization.",
        "tags": "instruction-tuning,gpt2,alpaca,lr-fix",
        "status": "complete",
        "hyperparams": {
            "learning_rate": "2e-5",
            "batch_size": "16",
            "epochs": "10",
            "warmup_steps": "200",
            "weight_decay": "0.05",
            "optimizer": "AdamW",
            "scheduler": "cosine_with_restarts",
            "max_seq_length": "512",
        },
        "samples": [
            {
                "prompt": "Explain what photosynthesis is in simple terms.",
                "expected": "Photosynthesis is the process by which plants use sunlight, water, and carbon dioxide to produce food and oxygen.",
                "actual": "Photosynthesis is the biological process where plants convert sunlight, water, and CO2 into glucose and oxygen through chlorophyll.",
                "score": 0.93,
            },
            {
                "prompt": "Write a haiku about the ocean.",
                "expected": "Waves crash on the shore / Endless blue stretches beyond / Peace within the deep",
                "actual": "Endless tides rolling / Moonlit waves kiss sandy shores / Ocean breathes in peace",
                "score": 0.91,
            },
            {
                "prompt": "What is the capital of France?",
                "expected": "The capital of France is Paris.",
                "actual": "Paris is the capital and largest city of France.",
                "score": 0.97,
            },
        ],
        "loss_params": {"start_loss": 2.6, "end_loss": 0.33, "noise": 0.04},
        "val_loss_params": {"start_loss": 2.7, "end_loss": 0.40, "noise": 0.05},
        "acc_params": {"start_acc": 0.32, "end_acc": 0.93, "noise": 0.015},
        "val_acc_params": {"start_acc": 0.30, "end_acc": 0.91, "noise": 0.02},
        "lr_start": 2e-5,
    },
    {
        "name": "Llama-3 8B LoRA Fine-Tune",
        "model_name": "llama3-8b-lora-v1",
        "base_model": "meta-llama/Meta-Llama-3-8B",
        "dataset": "open-platypus-25k",
        "description": "LoRA fine-tuning of Llama-3 8B on Open Platypus for reasoning tasks. Still in progress.",
        "tags": "lora,llama3,reasoning,platypus",
        "status": "training",
        "hyperparams": {
            "learning_rate": "3e-4",
            "batch_size": "8",
            "epochs": "10",
            "lora_r": "16",
            "lora_alpha": "32",
            "lora_dropout": "0.05",
            "optimizer": "paged_adamw_32bit",
            "scheduler": "linear",
            "max_seq_length": "2048",
            "gradient_checkpointing": "true",
        },
        "samples": [
            {
                "prompt": "Solve: If a train travels 120 miles in 2 hours, what is its average speed?",
                "expected": "The average speed is 60 miles per hour (120 miles / 2 hours = 60 mph).",
                "actual": "The train's average speed is 60 mph. Speed = Distance / Time = 120 / 2 = 60 miles per hour.",
                "score": 0.96,
            },
            {
                "prompt": "What is the derivative of x^3 + 2x?",
                "expected": "The derivative is 3x^2 + 2.",
                "actual": "d/dx(x^3 + 2x) = 3x^2 + 2",
                "score": 0.99,
            },
            {
                "prompt": "Summarize the French Revolution in 2 sentences.",
                "expected": "The French Revolution (1789-1799) was a period of radical political and societal change in France that abolished the monarchy and established a republic.",
                "actual": "The French Revolution was a transformative period from 1789-1799 during which the French monarchy was overthrown and republican ideals of liberty and equality reshaped French society.",
                "score": 0.90,
            },
        ],
        "loss_params": {"start_loss": 3.2, "end_loss": 0.28, "noise": 0.07},
        "val_loss_params": {"start_loss": 3.3, "end_loss": 0.35, "noise": 0.08},
        "acc_params": {"start_acc": 0.25, "end_acc": 0.95, "noise": 0.02},
        "val_acc_params": {"start_acc": 0.23, "end_acc": 0.93, "noise": 0.025},
        "lr_start": 3e-4,
    },
]


async def seed():
    await create_tables()
    print("Tables ready.")

    for exp_data in EXPERIMENTS:
        exp_id = await create_experiment(
            name=exp_data["name"],
            model_name=exp_data["model_name"],
            base_model=exp_data["base_model"],
            dataset=exp_data["dataset"],
            description=exp_data["description"],
            tags=exp_data["tags"],
        )
        print(f"  Created experiment [{exp_id}]: {exp_data['name']}")

        # Update status to complete/training using raw SQL
        import aiosqlite
        from db.database import DB_PATH
        async with aiosqlite.connect(DB_PATH) as db:
            await db.execute(
                "UPDATE experiments SET status = ? WHERE id = ?",
                (exp_data["status"], exp_id),
            )
            await db.commit()

        epochs = 10
        train_losses = fake_loss_curve(epochs, **exp_data["loss_params"])
        val_losses = fake_loss_curve(epochs, **exp_data["val_loss_params"])
        train_accs = fake_accuracy_curve(epochs, **exp_data["acc_params"])
        val_accs = fake_accuracy_curve(epochs, **exp_data["val_acc_params"])
        lr = exp_data["lr_start"]

        for e in range(epochs):
            # Simple cosine LR decay
            lr_e = lr * 0.5 * (1 + math.cos(math.pi * e / epochs))
            await log_epoch(
                experiment_id=exp_id,
                epoch=e + 1,
                train_loss=round(train_losses[e], 4),
                val_loss=round(val_losses[e], 4),
                train_acc=round(train_accs[e], 4),
                val_acc=round(val_accs[e], 4),
                lr=round(lr_e, 8),
            )

        for sample in exp_data["samples"]:
            await log_sample_output(
                experiment_id=exp_id,
                prompt=sample["prompt"],
                expected=sample["expected"],
                actual=sample["actual"],
                score=sample["score"],
            )

        await set_hyperparameters(exp_id, exp_data["hyperparams"])
        print(f"    Logged {epochs} epochs, {len(exp_data['samples'])} samples, {len(exp_data['hyperparams'])} hyperparams.")

    print("\nSeed complete! Run the backend and open the frontend.")


if __name__ == "__main__":
    asyncio.run(seed())
