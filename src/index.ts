import express from 'express';
import { Telegraf } from 'telegraf';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';

// Загрузка переменных из .env
dotenv.config();

const BOT_TOKEN = process.env.BOT_TOKEN || '';
const PORT = parseInt(process.env.PORT || '3000');
const APP_URL = process.env.APP_URL || 'http://localhost:3000';

if (!BOT_TOKEN) {
    console.error('Ошибка: BOT_TOKEN не найден в файле .env');
    console.error('Создайте файл .env и добавьте строку: BOT_TOKEN=ваш_токен');
    process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public'))); // ← ИСПРАВЛЕНО: ../public

// Эндпоинт для Mini App
app.get('/miniapp', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html')); // ← ИСПРАВЛЕНО
});

// Команда /start
bot.start((ctx) => {
    const userName = ctx.from.first_name;
    
    ctx.reply(
        `🐟🍄🫐 Привет, ${userName}!\n\n` +
        `Я — календарь рыбака-грибника-ягодника.\n\n` +
        `👇 Нажми на кнопку ниже, чтобы открыть календарь!`,
        {
            reply_markup: {
                inline_keyboard: [
                    [
                        {
                            text: 'Открыть календарь',
                            web_app: { url: `${APP_URL}/miniapp` }
                        }
                    ]
                ]
            }
        }
    );
});

// Команда /help
bot.help((ctx) => {
    ctx.reply(
        `📖 Помощь:\n\n` +
        `/start — начать работу\n` +
        `/help — эта справка\n\n` +
        `В календаре можно переключать вкладки:\n` +
        `🐟 Рыба — зелёные дни = хороший клёв\n` +
        `🍄 Грибы — зелёные дни = сезон сбора\n` +
        `🫐 Ягоды — зелёные дни = созревание`
    );
});

// Запуск бота в режиме polling
bot.launch()
    .then(() => {
        console.log('Бот запущен в режиме polling');
        console.log(`Бот @${bot.botInfo?.username || 'неизвестно'} готов к работе`);
    })
    .catch((err) => {
        console.error('Ошибка запуска бота:', err);
    });

// Запускаем сервер для Mini App
app.listen(PORT, () => {
    console.log(`Сервер Mini App запущен на порту ${PORT}`);
    console.log(`Локальный доступ: http://localhost:${PORT}/miniapp`);
    if (APP_URL !== 'http://localhost:3000') {
        console.log(`Публичный доступ: ${APP_URL}/miniapp`);
    }
});

// Остановка бота при завершении
process.once('SIGINT', () => {
    bot.stop('SIGINT');
    process.exit(0);
});
process.once('SIGTERM', () => {
    bot.stop('SIGTERM');
    process.exit(0);
});