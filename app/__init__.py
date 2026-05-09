from flask import Flask
from flask_login import LoginManager
from flask_socketio import SocketIO
from flask_sqlalchemy import SQLAlchemy

from config import Config

db = SQLAlchemy()
login_manager = LoginManager()
socketio = SocketIO(cors_allowed_origins="*")


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    db.init_app(app)
    login_manager.init_app(app)
    socketio.init_app(app, async_mode="eventlet")

    login_manager.login_view = "auth.login"
    login_manager.login_message_category = "info"

    from app.auth import auth_bp
    from app.routes import main_bp
    from app.api import api_bp
    from app.sockets import register_socket_handlers

    app.register_blueprint(auth_bp)
    app.register_blueprint(main_bp)
    app.register_blueprint(api_bp, url_prefix="/api")
    register_socket_handlers(socketio)

    with app.app_context():
        db.create_all()

    return app

