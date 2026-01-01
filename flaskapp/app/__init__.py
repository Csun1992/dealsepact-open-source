from flask import Flask


def create_app() -> Flask:
    app = Flask(__name__)
    # Import and register blueprints
    from .routes import main  # type: ignore

    app.register_blueprint(main)
    return app
