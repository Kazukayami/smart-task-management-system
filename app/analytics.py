import numpy as np
import pandas as pd


def build_task_analytics(tasks):
    records = [{"status": task.status} for task in tasks]
    frame = pd.DataFrame(records)

    total_tasks = int(len(frame))
    if total_tasks == 0:
        return {
            "total_tasks": 0,
            "completed_tasks": 0,
            "pending_tasks": 0,
            "completion_percentage": 0.0,
        }

    completed_tasks = int(np.sum(frame["status"].str.lower() == "completed"))
    pending_tasks = int(np.sum(frame["status"].str.lower() != "completed"))
    completion_percentage = round(float((completed_tasks / total_tasks) * 100), 2)

    return {
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "pending_tasks": pending_tasks,
        "completion_percentage": completion_percentage,
    }

