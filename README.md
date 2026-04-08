# ICHgram Fullstack

Fullstack-проект: **backend API на Node.js/Express/MongoDB** и **React-клиент**.

## Что внутри

- `backend/` — API с JWT, профилями, постами, лайками, комментариями, поиском, подписками, уведомлениями и сообщениями через Socket.io
- `client/` — React-клиент с экранами Login/Register, Home, Search, Explore, Profile, Edit Profile, Create Post, Notifications и Messages

## Запуск backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

## Запуск client

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

## Переменные окружения

### backend/.env

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ichgram
JWT_SECRET=9f4c2c7c1e7b4c2f9d8a6b3e1f0a5d7c8e9b1a2c3d4e5f6a7b8c9d0e1f2a3b4
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173,http://localhost:3000
```

### client/.env

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

## Примечания

- В архив не включаются `node_modules` и реальные `.env` файлы. Используйте `backend/.env.example` и `client/.env.example` как шаблоны.
