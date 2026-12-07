from __future__ import annotations

import asyncio
import hmac
from contextlib import asynccontextmanager, suppress
from pathlib import Path

from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.api import router as api_router
from app.config import APP_VERSION, BOT_MODE, BOT_TOKEN, BOT_WEBHOOK_SECRET, WEBAPP_URL
from app.database import init_db

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    bot_task = None
    bot = None
    dispatcher = None

    if BOT_TOKEN:
        try:
            from aiogram import Bot, Dispatcher
            from aiogram.types import MenuButtonWebApp, WebAppInfo
            from bot.handlers import router as bot_router

            bot = Bot(token=BOT_TOKEN)
            dispatcher = Dispatcher()
            dispatcher.include_router(bot_router)
            app.state.bot = bot
            app.state.dispatcher = dispatcher

            try:
                await bot.set_chat_menu_button(
                    menu_button=MenuButtonWebApp(
                        text="Secret Santa",
                        web_app=WebAppInfo(url=WEBAPP_URL),
                    )
                )
            except Exception:
                # Menu button setup is convenient but not required for the bot to run.
                pass

            if BOT_MODE == "webhook":
                if not WEBAPP_URL.startswith("https://"):
                    raise RuntimeError("Webhook rejimida WEBAPP_URL HTTPS bo'lishi shart.")
                if not BOT_WEBHOOK_SECRET:
                    raise RuntimeError("Webhook rejimida BOT_WEBHOOK_SECRET kiritilishi shart.")
                await bot.set_webhook(
                    url=f"{WEBAPP_URL}/telegram/webhook",
                    secret_token=BOT_WEBHOOK_SECRET,
                    allowed_updates=dispatcher.resolve_used_update_types(),
                    drop_pending_updates=False,
                )
                print("Telegram bot webhook rejimida ishga tushdi.")
            else:
                # Remove a previous webhook before using getUpdates long polling.
                await bot.delete_webhook(drop_pending_updates=False)
                bot_task = asyncio.create_task(dispatcher.start_polling(bot, handle_signals=False))
                print("Telegram bot polling rejimida ishga tushdi.")
        except Exception as exc:
            print(f"Bot ishga tushmadi: {exc}")
            app.state.bot = None
            app.state.dispatcher = None
            if BOT_MODE == "webhook":
                raise
    else:
        app.state.bot = None
        app.state.dispatcher = None
        print("BOT_TOKEN kiritilmagan: API va lokal Mini App rejimi ishlaydi, Telegram bot ishlamaydi.")

    yield

    if dispatcher and bot_task:
        with suppress(Exception):
            await dispatcher.stop_polling()
        bot_task.cancel()
        with suppress(asyncio.CancelledError, Exception):
            await bot_task
    if bot:
        with suppress(Exception):
            await bot.session.close()


app = FastAPI(
    title="Secret Santa Mini App",
    description="Telegram Secret Santa bot and Mini App backend",
    version=APP_VERSION,
    lifespan=lifespan,
)
app.include_router(api_router)
app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")


@app.post("/telegram/webhook", include_in_schema=False)
async def telegram_webhook(
    request: Request,
    x_telegram_bot_api_secret_token: str | None = Header(default=None),
):
    bot = getattr(request.app.state, "bot", None)
    dispatcher = getattr(request.app.state, "dispatcher", None)
    if BOT_MODE != "webhook" or not bot or not dispatcher or not BOT_WEBHOOK_SECRET:
        raise HTTPException(status_code=503, detail="Telegram webhook is not configured.")
    if not x_telegram_bot_api_secret_token or not hmac.compare_digest(
        x_telegram_bot_api_secret_token, BOT_WEBHOOK_SECRET
    ):
        raise HTTPException(status_code=403, detail="Invalid Telegram webhook secret.")

    try:
        from aiogram.types import Update
        payload = await request.json()
        update = Update.model_validate(payload, context={"bot": bot})
        await dispatcher.feed_update(bot, update)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Invalid Telegram update payload.") from exc
    return {"ok": True}


@app.get("/", include_in_schema=False)
def index():
    return FileResponse(FRONTEND_DIR / "index.html")
