# TaskFlow

A small task board built with **Laravel for Go**, **Inertia + React**, **TypeScript**, **Tailwind CSS**, and a **MySQL / MariaDB** database. The application is a working example of the framework: routing, resource handlers, validation, models, forward-only migrations, seeding, Inertia pages, and feature tests.

## Features

- Task list with search, status and priority filters, and three sort orders
- Dashboard counters for total, todo, in progress, done, and overdue tasks
- Create, show, edit, and delete tasks (resource routes)
- Server-side validation with inline error messages
- Pagination (10 tasks per page) and flash toasts after each write
- Feature tests for listing, filtering, searching, creating, updating, and deleting

## Stack

| Layer | Choice |
| --- | --- |
| Framework | [Laravel for Go](https://laravel.com/go/docs) (`go.laravel.com` v0.2.0) |
| Language | Go 1.27+ |
| Frontend | Inertia v3, React 19, TypeScript, Tailwind CSS v4, Vite |
| Database | MySQL 8 / MariaDB 10.6+ |

## Requirements

- Go 1.27 or newer
- Node.js 22.18+, 24.11+, or newer
- MySQL or MariaDB running locally
- The [Laravel CLI](https://laravel.com/go/docs/installation) (`curl -fsSL https://laravel.com/install.sh | sh`)

## Getting started

```sh
git clone git@github.com:sfauzi/laravel-go.git
cd laravel-go
cp .env.example .env
```

Generate an application key and point `DATABASE_URL` at your database (use `mysql://` or `mariadb://` depending on your server):

```sh
laravel key:generate

mysql -u root -p -e "CREATE DATABASE laravel_go CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
```

```ini
DATABASE_URL=mariadb://root:secret@127.0.0.1:3306/laravel_go
```

Install the dependencies, create the tables, load the demo data, and start everything:

```sh
npm install
laravel migrate
laravel db:seed
laravel dev            # server + queue worker + Vite
```

The app is served at <http://localhost:8000>.

## Project layout

| Path | What it holds |
| --- | --- |
| `models/task.go` | `Task` model with its status and priority enums |
| `handlers/tasks/tasks.go` | Resource handlers: index, create, store, show, edit, update, destroy |
| `routes/web.go` | Web routes, including the `tasks` resource |
| `database/migrations/` | Forward-only migrations, including the `tasks` table |
| `database/seeders/` | Demo data (five tasks) |
| `database/factories/` | Factories used by the tests |
| `resources/js/pages/Tasks/` | Inertia pages for the board |
| `tests/feature/tasks_test.go` | Feature tests for the task board |

## Commands

```sh
go test ./...        # feature tests (uses a separate <database>_test database)
gofmt -w .           # format Go
go vet ./...         # vet Go
npm run types:check  # TypeScript typecheck
npm run check        # frontend lint and format check
npm run build        # production frontend build
```

## Production build

```sh
npm run build
go build -o app .
APP_ENV=production APP_DEBUG=false ./app
```

Keep `public/` and `storage/` next to the binary, and set `APP_KEY`, `APP_URL`, and `DATABASE_URL` in the server environment.
