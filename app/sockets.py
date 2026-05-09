from flask_login import current_user
from flask_socketio import join_room


def register_socket_handlers(socketio):
    @socketio.on("connect")
    def handle_connect():
        if current_user.is_authenticated:
            join_room(f"user-{current_user.id}")
            socketio.emit("notification", {"message": "Live task updates connected."})
        else:
            return False

