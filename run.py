import os

import uvicorn


if __name__ == "__main__":
    # One worker keeps the in-process Aiogram dispatcher and API state consistent.
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=False, workers=1)
