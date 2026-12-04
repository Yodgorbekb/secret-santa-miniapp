from aiogram import Router
from aiogram.filters import Command, CommandObject, CommandStart
from aiogram.types import InlineKeyboardButton, InlineKeyboardMarkup, Message, WebAppInfo

from app.config import WEBAPP_URL

router = Router(name="secret-santa-bot")


def app_keyboard(url: str, text: str = "🎁 Mini App'ni ochish") -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(
        inline_keyboard=[[InlineKeyboardButton(text=text, web_app=WebAppInfo(url=url))]]
    )


@router.message(CommandStart())
async def start_handler(message: Message, command: CommandObject) -> None:
    arg = command.args or ""
    if arg.startswith("join_"):
        code = arg.removeprefix("join_").upper()
        url = f"{WEBAPP_URL}/?join={code}"
        await message.answer(
            "🎄 Sizni Secret Santa guruhiga taklif qilishdi!\n\nMini App'ni oching va ishtirok etish uchun qo'shiling.",
            reply_markup=app_keyboard(url, "🎅 Guruhga qo'shilish"),
        )
        return

    await message.answer(
        "🎅 Secret Santa'ga xush kelibsiz!\n\nYangi yil sovg'a almashuvini yarating, do'stlaringizni taklif qiling va maxfiy raqam tanlang.",
        reply_markup=app_keyboard(WEBAPP_URL),
    )


@router.message(Command("app"))
async def app_handler(message: Message) -> None:
    await message.answer(
        "Secret Santa Mini App:",
        reply_markup=app_keyboard(WEBAPP_URL),
    )


@router.message(Command("help"))
async def help_handler(message: Message) -> None:
    await message.answer(
        "Qanday ishlaydi?\n"
        "1. Leader yangi Secret Santa guruhini yaratadi.\n"
        "2. Taklif havolasini do'stlariga yuboradi.\n"
        "3. Ishtirokchilar qo‘shilgach, leader “Raqam tanlashni boshlash” tugmasini bosadi.\n"
        "4. Hamma tanlagach, maxfiy taqsimot ochiladi.\n"
        "5. Gemini sovg'a g'oyalarini taklif qiladi.\n\n"
        "Mini App'ni ochish uchun /app buyrug'ini yuboring."
    )
