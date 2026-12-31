# Security Policy

## Supported versions

Security fixes are applied to the latest commit on `main` and the latest `1.x` release.

## Reporting a vulnerability

Please do **not** open a public GitHub issue for security vulnerabilities.

Use GitHub's private vulnerability reporting:

1. Open the [Security tab](https://github.com/mr-captrox/ShoeStore/security) and choose
   **Report a vulnerability**, or go directly to
   [the advisory form](https://github.com/mr-captrox/ShoeStore/security/advisories/new).
2. Describe the affected component, steps to reproduce, potential impact, and any suggested fix.
3. Include the commit SHA or release version plus relevant logs or screenshots. Remove secrets,
   tokens, and personal data first.

If private reporting is unavailable, contact the maintainer privately through
[GitHub](https://github.com/mr-captrox).

### What to expect

- Initial acknowledgement within 3 business days.
- Triage and a remediation plan after the report is validated.
- Coordinated disclosure once a fix is available. Please allow reasonable time for a patch
  before publishing details.

## Scope

Useful reports include:

- Authentication, JWT rotation/blacklist, or role-based access control bypasses
- Order pricing, stock reservation, restock, or race-condition flaws
- Checkout or API throttling bypasses and abuse vectors
- Injection, XSS, CSRF, or server-side request forgery
- Exposed secrets or insecure production/CI configuration
- Vulnerabilities in dependencies pinned by the project

Out of scope:

- The missing payment gateway integration (documented as a current limitation)
- Local development credentials, example domains, or local `.env` files
- Issues that require a compromised device, browser extension, or GitHub account
- Automated scanner output without a reproducible impact assessment

## Security practices in this repository

- Secrets are read from environment variables; `.env` files and media uploads are gitignored.
- The production settings enforce HTTPS redirects, HSTS, secure cookies, and clickjacking and
  content-type protections.
- Checkout totals, stock checks, and stock decrements are calculated server-side inside a
  PostgreSQL transaction with row locks.
- Authentication uses short-lived JWT access tokens with rotating, blacklistable refresh tokens
  and rate limiting on login and guest checkout.
- GitHub Actions runs dependency audits and dependency review, and Dependabot tracks updates.
