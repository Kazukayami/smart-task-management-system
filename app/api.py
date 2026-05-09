from flask import Blueprint, jsonify, request
from flask_login import current_user, login_required

from app import db, socketio
from app.analytics import build_task_analytics
from app.models import Task

api_bp = Blueprint("api", __name__)

VALID_PRIORITIES = {"Low", "Medium", "High"}
VALID_STATUSES = {"Pending", "In Progress", "Completed"}


def _task_or_404(task_id):
    return Task.query.filter_by(id=task_id, user_id=current_user.id).first_or_404()


def _emit_task_update(action, task=None):
    tasks = Task.query.filter_by(user_id=current_user.id).all()
    socketio.emit(
        "task_update",
        {
            "action": action,
            "task": task.to_dict() if task else None,
            "analytics": build_task_analytics(tasks),
        },
        room=f"user-{current_user.id}",
    )


@api_bp.get("/tasks")
@login_required
def get_tasks():
    tasks = (
        Task.query.filter_by(user_id=current_user.id)
        .order_by(Task.created_date.desc())
        .all()
    )
    return jsonify([task.to_dict() for task in tasks])


@api_bp.post("/tasks")
@login_required
def add_task():
    payload = request.get_json(silent=True) or request.form
    title = payload.get("title", "").strip()
    description = payload.get("description", "").strip()
    priority = payload.get("priority", "Medium")
    status = payload.get("status", "Pending")

    if not title:
        return jsonify({"error": "Title is required."}), 400
    if priority not in VALID_PRIORITIES:
        return jsonify({"error": "Priority must be Low, Medium, or High."}), 400
    if status not in VALID_STATUSES:
        return jsonify({"error": "Status must be Pending, In Progress, or Completed."}), 400

    task = Task(
        title=title,
        description=description,
        priority=priority,
        status=status,
        user_id=current_user.id,
    )
    db.session.add(task)
    db.session.commit()
    _emit_task_update("created", task)
    return jsonify(task.to_dict()), 201


@api_bp.put("/tasks/<int:task_id>")
@login_required
def update_task(task_id):
    task = _task_or_404(task_id)
    payload = request.get_json(silent=True) or request.form

    if "title" in payload:
        title = payload.get("title", "").strip()
        if not title:
            return jsonify({"error": "Title cannot be empty."}), 400
        task.title = title

    if "description" in payload:
        task.description = payload.get("description", "").strip()

    if "priority" in payload:
        priority = payload.get("priority")
        if priority not in VALID_PRIORITIES:
            return jsonify({"error": "Priority must be Low, Medium, or High."}), 400
        task.priority = priority

    if "status" in payload:
        status = payload.get("status")
        if status not in VALID_STATUSES:
            return jsonify({"error": "Status must be Pending, In Progress, or Completed."}), 400
        task.status = status

    db.session.commit()
    _emit_task_update("updated", task)
    return jsonify(task.to_dict())


@api_bp.delete("/tasks/<int:task_id>")
@login_required
def delete_task(task_id):
    task = _task_or_404(task_id)
    task_data = task.to_dict()
    db.session.delete(task)
    db.session.commit()
    _emit_task_update("deleted")
    return jsonify({"deleted": task_data})


@api_bp.get("/analytics")
@login_required
def analytics():
    tasks = Task.query.filter_by(user_id=current_user.id).all()
    return jsonify(build_task_analytics(tasks))

