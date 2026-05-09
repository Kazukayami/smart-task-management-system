from flask import Blueprint, redirect, render_template, url_for
from flask_login import current_user, login_required

from app.analytics import build_task_analytics
from app.models import Task

main_bp = Blueprint("main", __name__)


@main_bp.route("/")
def index():
    if current_user.is_authenticated:
        return redirect(url_for("main.dashboard"))
    return redirect(url_for("auth.login"))


@main_bp.route("/dashboard")
@login_required
def dashboard():
    tasks = (
        Task.query.filter_by(user_id=current_user.id)
        .order_by(Task.created_date.desc())
        .all()
    )
    analytics = build_task_analytics(tasks)
    return render_template("dashboard.html", tasks=tasks, analytics=analytics)

