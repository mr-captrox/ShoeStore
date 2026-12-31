# Contributing to ShoeStore

Thanks for your interest in improving ShoeStore. The project is a Django REST API and a
React storefront plus team dashboard, and contributions of all sizes are welcome.

## Before you start

- Check existing issues and pull requests to avoid duplicate work.
- Open an issue to discuss larger features or refactors before writing code.
- For security vulnerabilities, do **not** open a public issue. Follow
  [SECURITY.md](SECURITY.md) instead.
- Keep changes focused. A small pull request that solves one problem is easier to review.

## Development setup

The full local setup is documented in the [README](README.md#quick-start). In short you need
Python 3.14, PostgreSQL 15, Node.js 24+, and optionally Redis 7 for the Celery worker.

```bash
# Terminal 1: API
cd backend
python3.14 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements/development.txt
cp .env.example .env
createdb shoestore
python manage.py migrate
python manage.py seed_catalog
python manage.py runserver 127.0.0.1:8001

# Terminal 2: frontend
cd frontend
cp .env.example .env
npm ci
npm run dev
```

Never commit `.env` files, credentials, API tokens, or uploaded media. Use the `.env.example`
templates when adding or changing configuration.

## Branches and commits

- Branch from `main` using a short descriptive name, for example `feat/cart-drawer`,
  `fix/order-status`, `docs/deploy-notes`, or `chore/dependencies`.
- Keep commits small and focused on one logical change.
- Write commit subjects in the imperative mood and keep them under about 72 characters.
- Use a commit body to explain **why** a change is needed when the subject is not enough.
- Rebase on `main` and resolve conflicts before requesting review.

## Checks

Run the same checks locally that CI runs:

```bash
# Backend (from backend/ with the virtualenv active)
python manage.py check
python manage.py makemigrations --check --dry-run
ruff check . --no-cache
ruff format --check .

# Frontend (from frontend/)
npm run lint
npm run typecheck
npm run build
```

If you change a model, include the generated migration in the same pull request.

## Pull requests

1. Fill in the pull request template and link any related issue.
2. Include screenshots or a short recording for storefront or dashboard UI changes.
3. Update the README, environment templates, or API documentation when behaviour changes.
4. Make sure GitHub Actions checks pass. `main` is protected, so pull requests are required and
   all required checks must be green before merging.
5. Pull requests are squash-merged and the source branch is deleted automatically.

## Reporting bugs and requesting features

Use the issue templates in [`.github/ISSUE_TEMPLATE`](.github/ISSUE_TEMPLATE) so reports include
the context needed to reproduce and prioritise them.

## License

By contributing, you agree that your contributions are licensed under the
[MIT License](LICENSE).
