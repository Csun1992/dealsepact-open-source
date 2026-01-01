import asyncio
import os

import hypercorn.asyncio
from dotenv import load_dotenv
from hypercorn.config import Config

from app import create_app

load_dotenv()

app = create_app()


async def run() -> None:
    host = os.environ.get("FLASK_RUN_HOST", "0.0.0.0")
    port = int(os.environ.get("FLASK_RUN_PORT", 5000))
    config = Config()
    config.bind = [f"{host}:{port}"]
    config.use_reloader = True
    await hypercorn.asyncio.serve(app, config)


if __name__ == "__main__":
    asyncio.run(run())
