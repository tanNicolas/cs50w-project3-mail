# CS50W Project 3 — Mail

An email client built with Django and Bootstrap 4 as part of
[CS50's Web Programming with Python and JavaScript](https://cs50.harvard.edu/web/).
Users can register, log in, compose emails to other users, and organize their
mail into inbox, sent and archive folders.
You can visit a hosted version on AWS Lightsail [here](https://django-mail.0h9rah8ctatb4.sa-east-1.cs.amazonlightsail.com/login).

> **Specification:** <https://cs50.harvard.edu/web/projects/3/mail/>

## Demo

A video is **required** by the course

[![Project3](https://img.youtube.com/vi/sLe6AY9xkiE/0.jpg)](https://www.youtube.com/watch?v=sLe6AY9xkiE)

## Features

- **Auth** — register, log in, log out; Django sessions and password hashing.
- **Inbox / Sent / Archive** — three mailboxes, each listing emails in reverse
  chronological order with sender, subject and timestamp. Read emails are
  styled differently from unread ones.
- **Compose** (`/emails`) — send an email to one or more comma-separated
  addresses; unknown recipients return an error. A welcome mail is sent
  automatically to new users.
- **Email view** (`/emails/<id>`) — shows sender, recipients, subject,
  timestamp and body; opening an email marks it as read.
- **Archive / Unarchive** — archive inbox emails and unarchive them back into
  the inbox.
- **Reply** — pre-fills the compose form with the sender, a `Re:` subject and
  the quoted original message.
- **SPA-style UI** — a single page swaps between mailboxes, compose and email
  views using `fetch` against the JSON API.

## Routes

| URL                  | Method   | Purpose                                      |
| -------------------- | -------- | -------------------------------------------- |
| `/`                  | GET      | Inbox (login required)                       |
| `/login` · `/logout` | GET/POST | Authentication                               |
| `/register`          | GET/POST | Create an account                            |
| `/emails`            | POST     | Send an email                                |
| `/emails/<mailbox>`  | GET      | List `inbox`, `sent` or `archive` emails     |
| `/emails/<id>`       | GET/PUT  | Read an email / update its `read`/`archived` |

## Files

| Path                                  | Purpose                                                    |
| ------------------------------------- | ---------------------------------------------------------- |
| `project3/`                           | Project settings, root URLs, WSGI/ASGI                     |
| `mail/models.py`                      | `User` and `Email` models with JSON serialization          |
| `mail/views.py`                       | Auth views and the email JSON API                          |
| `mail/urls.py`                        | URL configuration of the `mail` app                        |
| `mail/utils.py`                       | Welcome email helper for new users                         |
| `mail/templates/mail/`                | `layout.html`, `inbox.html`, `login.html`, `register.html` |
| `mail/static/mail/`                   | `inbox.js`, `styles.css`, favicon and images               |
| `Dockerfile`                          | Production image: migrate + gunicorn on port 8000          |
| `requirements.txt` / `pyproject.toml` | Dependencies (Django, gunicorn, whitenoise, dotenv)        |
| `db.sqlite3`                          | SQLite database                                            |

## Usage

With [uv](https://docs.astral.sh/uv/):

```bash
uv sync
uv run python manage.py migrate
uv run python manage.py collectstatic --noinput
uv run python manage.py runserver
```

Or with pip:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py collectstatic --noinput
python manage.py runserver
```

Or with Docker:

```bash
docker build -t django-mail .
docker run --env-file .env -p 8000:8000 django-mail
```

`DJANGO_SECRET_KEY` is read from `.env` (falls back to `placeholder`). Create an
admin account with `python manage.py createsuperuser`.

Then visit <http://localhost:8000>.

## Specification checklist

- [x] **Send Mail** — compose and send to multiple recipients; errors for
      unknown users.
- [x] **Mailbox** — inbox, sent and archive, reverse chronological.
- [x] **View Email** — full details, marks as read on open.
- [x] **Archive and Unarchive** — toggle archived state.
- [x] **Reply** — pre-filled recipient, `Re:` subject and quoted body.
- [x] **Aesthetics** — Bootstrap 4 plus custom stylesheet, shared layout.
