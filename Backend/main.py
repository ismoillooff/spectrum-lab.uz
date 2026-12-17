"""Entry point: ``uvicorn main:app --host 127.0.0.1 --port 8115``.

The application lives in the ``app`` package (config, schemas, repository,
telegram, security, routers). See README.md for production deployment.
"""

from app import create_app

app = create_app()

if __name__ == "__main__":
    import uvicorn

    settings = app.state.settings
    uvicorn.run("main:app", host=settings.host, port=settings.port, proxy_headers=True, forwarded_allow_ips="127.0.0.1")
