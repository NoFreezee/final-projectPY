# Доска объявлений · Real-time (React + FastAPI + PostgreSQL)

Полноценный финальный проект курса: доска объявлений с авторизацией, ролями пользователей, админ-панелью и WebSocket-обновлениями в реальном времени.

## Возможности

- **Регистрация и вход** с JWT-токенами
- **Роли:** обычный пользователь и администратор
- **Создание объявлений** (заголовок, описание, цена, категория)
- **Лента объявлений** с мгновенными обновлениями через WebSocket
- **Детали и редактирование** своих объявлений
- **Профиль** с моими объявлениями
- **Админ-панель:** просмотр всех пользователей, бан/разбан, скрытие/показ любых объявлений
- **Администратор по умолчанию:** логин `admin`, пароль `admin123`

## Структура проекта

```
main.py               # Точка входа FastAPI, CORS, инициализация БД и админа
config.py             # Настройки из .env (DATABASE_URL, SECRET_KEY, CORS_ORIGINS)
database.py           # SQLAlchemy engine, сессия, Base
models/
  user.py             # Модель пользователя (email, username, пароль, роли, активность)
  ad.py               # Модель объявления (заголовок, описание, цена, категория, владелец)
schemas/
  user.py             # Pydantic схемы пользователя (регистрация, вход, ответ, токен)
  ad.py               # Pydantic схемы объявления (создание, обновление, ответ, событие WS)
crud/
  user.py             # CRUD для пользователей
  ad.py               # CRUD для объявлений
routers/
  auth.py             # /api/auth/register, /api/auth/login, /api/auth/me
  ads.py              # /api/ads (CRUD) + WebSocket /ws/ads с ConnectionManager
  users.py            # /api/users (профиль, список, админ-редактирование ролей)
  admin.py            # /api/admin/ads/{id} (админ-редактирование объявлений)
security.py           # Хеширование паролей, создание и декодирование JWT
dependencies.py       # get_db, get_current_user, get_current_admin
.env                  # Переменные окружения (не коммитить)
.env.example          # Пример переменных окружения
docker-compose.yml    # PostgreSQL + backend (Docker)
Dockerfile            # Образа бэкенда
pyproject.toml        # Зависимости Python
requirements.txt      # Копия зависимостей
frontend/             # Vite + React + react-router-dom
  src/
    contexts/AuthContext.tsx   # Контекст аутентификации (JWT в localStorage)
    components/Navbar.tsx      # Навигация
    components/AdCard.tsx      # Карточка объявления
    pages/HomePage.tsx         # Лента с WebSocket
    pages/AdCreate.tsx         # Создание объявления
    pages/AdDetail.tsx         # Детали объявления
    pages/AdEdit.tsx           # Редактирование объявления
    pages/Login.tsx            # Вход
    pages/Register.tsx         # Регистрация
    pages/Profile.tsx          # Профиль пользователя
    pages/AdminPanel.tsx       # Админ-панель (бан пользователей, скрытие объявлений)
    App.tsx                    # Роутинг
```

## Как запустить

### Через Docker (рекомендуется)

```bash
cd /home/blacer/projects/python-react/final_project
docker compose up -d
```

Бэкенд будет доступен на `http://localhost:8000`.
Откройте фронтенд в режиме разработки (см. ниже).

### Локально без Docker

Нужен запущенный PostgreSQL на `localhost:5432` с базой `final_db` и пользователем `final_user` / `final_pass`.

```bash
cd /home/blacer/projects/python-react/final_project

# Бэкенд
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Фронтенд (в другом терминале)
cd frontend
npm install
npm run dev
```

Откройте `http://localhost:5173`.

## Для защиты проекта

1. Запустите бэкенд и фронтенд.
2. Войдите как администратор: логин `admin`, пароль `admin123`.
3. Создайте обычное пользовательское аккаунт через регистрацию.
4. Подготовьте **две вкладки браузера** (или два браузера):
   - В одной войдите как обычный пользователь и создайте объявление.
   - Во второй откройте ленту (можно без входа) — новое объявление появится мгновенно через WebSocket.
5. Перейдите в админ-панель (`/admin`) — покажите бан пользователя и скрытие объявления.
6. Объясните архитектуру: `ConnectionManager` для WebSocket, CORS через `.env`, JWT-аутентификация, структура backend (`main.py`, `config.py`, `models/`, `routers/`).

## Тесты

```bash
cd /home/blacer/projects/python-react/final_project
pytest
```

Тесты проверяют `/api/health` и рассылку объявлений через WebSocket.
