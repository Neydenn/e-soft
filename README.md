# TODO List

Web-приложение для управления задачами: пользователь может создавать задачи для себя и своих подчиненных, менять статусы и смотреть задачи в разных группировках.

## Запуск через Docker

Создайте `.env` в корне проекта:

```bash
cp .env.example .env
```

Заполните обязательные поля:

```env
POSTGRES_DB=todo_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres

JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
```

Секреты можно создать так:

```bash
openssl rand -base64 64
```

Запустите проект:

```bash
docker-compose up --build
```

После запуска:

- frontend: `http://localhost:5174`
- backend: `http://localhost:3000`
- postgres: `localhost:5432`
- redis: `localhost:6379`

## Стартовый менеджер

При старте backend-контейнера запускается seed-скрипт. Он создает менеджера, если пользователя с таким логином еще нет.

Данные по умолчанию:

```env
DEFAULT_MANAGER_LOGIN=manager
DEFAULT_MANAGER_PASSWORD=manager123
DEFAULT_MANAGER_FIRST_NAME=Manager
DEFAULT_MANAGER_LAST_NAME=User
DEFAULT_MANAGER_PATRONYMIC=
```

Для входа после первого запуска используйте:

```text
login: manager
password: manager123
```

Чтобы создать подчиненного, зарегистрируйте нового пользователя на сайте и укажите в поле “Логин руководителя” значение `manager`.

## Swagger
```
http://localhost:3000/api
```

## Полезные команды

```bash
cd client && npm run dev
cd client && npm run build
cd server && npm run start:dev
cd server && npm run build
cd server && npm run seed:manager
```
