# STTV BETA 1

STTV — Counter-Strike портал для небольших и развивающихся команд: команды, игроки, турниры, матчи, CTR, трансферы, live/GSI и модерация контента.

## Первый запуск

1. Запусти `FIRST_RUN.bat`.
2. Введи логин, email и пароль владельца.
3. Скрипт создаст ADMIN и покажет случайный скрытый адрес Control Center.
4. Сайт откроется на `http://localhost:3320`.

Если владелец уже создан — дальше достаточно `start.bat`.

`/admin` специально не существует и возвращает 404. Скрытый Control Center показывается только аккаунтам ADMIN/TRUSTED в меню профиля.

## Аккаунты

Работают три варианта:

- email / логин + пароль;
- Steam OpenID;
- FACEIT Connect OAuth2.

Пароли хранятся как salted `scrypt` hash, а не открытым текстом.

Для FACEIT укажи переменные окружения:

```text
FACEIT_CLIENT_ID=...
FACEIT_CLIENT_SECRET=...
PUBLIC_ORIGIN=https://your-domain.example
```

Callback URL приложения FACEIT:

```text
https://your-domain.example/auth/faceit/callback
```

Steam OpenID работает через callback:

```text
https://your-domain.example/auth/steam/callback
```

## Роли

- `USER` — аккаунт, создание команды, отправка изменений.
- `ORGANIZER` — дополнительно создание и управление турнирами.
- `TRUSTED` — модератор/доверенное лицо, имеет Control Center.
- `ADMIN` — владелец, полный доступ и назначение ролей.

Роль ORGANIZER пользователь запрашивает через Creator Studio. Заявку подтверждает staff.

## Команды

Creator Studio → «Создать команду».

При регистрации команды обязательны ровно 5 игроков. Для каждого:

- ник;
- имя и фамилия;
- дата рождения;
- Steam64;
- FACEIT;
- роль: AWP / IGL-Captain / Rifler / Entry / Lurker / Support;
- фото необязательно — без фото используется силуэт.

Создатель команды не показывается в публичном профиле. В команде автоматически считается средний возраст по датам рождения.

После подтверждения новая команда имеет `CTR —`. Рейтинг появляется только после первого подтверждённого официального результата.

### Изменения состава

Владелец команды может отправить заявку на:

- новый логотип / название / страну / coach;
- игрок → Free Agent;
- игрок → Bench;
- игрок → другая команда;
- добавить существующего игрока STTV;
- зарегистрировать нового игрока.

После одобрения автоматически создаётся запись в Transfers. Если игрок переходит между командами, его текущая `teamSlug` меняется, поэтому он исчезает из старого активного состава и появляется в новом.

## Турниры

Для создания нужна роль ORGANIZER.

Форма поддерживает:

- 8 / 16 / 24 / 32 slots;
- даты;
- ONLINE или локацию;
- BO1 / BO3 / BO5;
- playoff;
- groups + playoff;
- qualification;
- количество групп;
- общий prize pool;
- выплаты 1 / 2 / 3–4 местам;
- entry fee;
- map pool;
- banner / logo.

Организатор выбирает команды и запускает автоматическую жеребьёвку. Она создаётся как заявка и становится публичной после модерации.

Официальный матч турнира требует GOTV/CSTV address. Это условие live-пула STTV.

## CTR

CTR Beta — внутренняя рейтинговая система STTV для команд.

- нет стартовых «1000/1500» публичных очков;
- новая команда до первого подтверждённого матча отображается `—`;
- после первого результата она входит в рейтинг;
- изменения за матч небольшие и зависят от силы соперника;
- на странице матча до игры показывается прогноз CTR за win/loss;
- каждую полную неделю применяется небольшой decay;
- после периода неактивности decay немного усиливается.

Параметры находятся в `data/db.json` → `ctrMeta`.

## Главная

Главная сделана как компактный esports portal:

- Top-5 CTR команд;
- до 5 активных/предстоящих турниров;
- главный турнир;
- новости;
- маленький блок матчей только если матч LIVE или стартует в ближайшие 2 часа;
- Top-5 игроков;
- до 8 подтверждённых трансферов;
- одна реклама.

Завершённые турниры автоматически не показываются в основном списке главной. Внутренний live test скрыт с public home.

## Live Match Center / GSI

Низколатентный live engine включён в Beta:

- native CS2 GSI;
- SSE stream в браузер вместо 500 ms polling;
- Canvas radar + interpolation;
- scoreboard;
- game log / inferred killfeed;
- GSI packet rate;
- GOTV/CSTV;
- official stream;
- импорт radar/overview из локальной CS2.

Инструменты:

- `INSTALL_GSI_TEST_MATCH.bat`
- `IMPORT_CS2_RADARS.bat`
- `LIVE_GSI_SETUP.txt`

## Конфигурация

Смотри `CONFIG_EXAMPLE.txt`.

Можно изменить скрытый control URL переменной:

```text
STTV_CONTROL_PATH=/my-private-control
```

Если переменная не задана, `SETUP_OWNER` генерирует случайный URL и сохраняет его в `data/db.json`.

## Перед публичным production

Эта сборка — Beta. Для реального публичного сервера рекомендуется:

- HTTPS + reverse proxy;
- вынести пользователей/заявки/контент из JSON в PostgreSQL или другую БД;
- persistent session store вместо памяти процесса;
- резервные копии;
- rate limiting и email verification;
- хранить FACEIT secret только в переменных окружения;
- не публиковать `data/db.json` как статический файл.

Сам `data` каталог сервером как static не раздаётся.

## Public beta deployment
For GitHub + Railway, read `DEPLOY_GITHUB_RAILWAY.md`. This build supports `STTV_DATA_DIR=/data`, persistent uploads, and environment-based first ADMIN bootstrap.
