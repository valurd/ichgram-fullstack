# ICHgram Backend

Backend выполнен на **Node.js + Express + MongoDB + Mongoose**.

## Что реализовано

- регистрация и логин с **JWT**
- хэширование паролей через **bcrypt**
- защита приватных маршрутов через middleware
- профиль пользователя: просмотр и редактирование
- загрузка аватара и изображений постов через **multer** с сохранением в **Base64**
- CRUD для постов
- лайки и комментарии
- поиск пользователей
- explore/feed
- подписки и отписки
- уведомления
- обмен сообщениями и базовая интеграция с **Socket.io**

## Структура проекта

```text
config/
controllers/
middlewares/
models/
routes/
utils/
server.js
```

## Установка

```bash
npm install
cp .env.example .env
npm run dev
```

## Переменные окружения

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ichgram
JWT_SECRET=9f4c2c7c1e7b4c2f9d8a6b3e1f0a5d7c8e9b1a2c3d4e5f6a7b8c9d0e1f2a3b4
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173,http://localhost:3000
```

## Основные routes

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Users

- `GET /api/users/:id`
- `PUT /api/users/profile`

### Posts

- `GET /api/posts`
- `GET /api/posts/explore`
- `GET /api/posts/user/:userId`
- `GET /api/posts/:id`
- `POST /api/posts`
- `PUT /api/posts/:id`
- `DELETE /api/posts/:id`

### Likes

- `POST /api/likes/:postId/toggle`
- `GET /api/likes/:postId`

### Comments

- `GET /api/comments/:postId`
- `POST /api/comments/:postId`
- `DELETE /api/comments/:commentId`

### Search

- `GET /api/search/users?q=alex`

### Follows

- `POST /api/follows/:userId/toggle`
- `GET /api/follows/followers/:userId`
- `GET /api/follows/following/:userId`

### Notifications

- `GET /api/notifications`
- `PATCH /api/notifications/:id/read`
- `PATCH /api/notifications/read-all`

### Messages

- `GET /api/messages/:targetUserId`
- `POST /api/messages/:targetUserId`

## Socket.io

Клиент может:

- подключиться к комнате пользователя: `joinUser`
- подключиться к комнате чата: `joinRoom`
- покинуть комнату: `leaveRoom`

Сервер отправляет событие `receiveMessage` при новом сообщении.

## Пример загрузки файла

Для маршрутов создания/обновления постов передаётся `multipart/form-data`:

- `image` — файл изображения
- `caption` — текст поста

Для обновления профиля:

- `profile_image` — файл изображения
- `fullName`, `bio`, `username` — текстовые поля
