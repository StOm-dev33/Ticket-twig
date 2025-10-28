# Twig Implementation - TicketApp

This is a Twig (PHP) implementation of the Ticket Management app. It uses Twig for templates but implements authentication and ticket storage entirely in the browser (localStorage) so no backend DB is required.

Prerequisites
- PHP 7.4+
- Composer

Quick start (Windows PowerShell)

```powershell
cd twig-app
composer install
php -S localhost:8000 -t public
```

Open http://localhost:8000 in your browser.

Notes
- The app uses localStorage keys:
  - `ticketapp_session` — authentication token
  - `ticketapp_tickets` — JSON array with tickets
- Auth, protected routes and ticket CRUD are implemented in `public/app.js` using client-side logic. Server (PHP + Twig) only renders templates and assets.

Files of interest
- `public/index.php` — front controller that serves templates via Twig
- `templates/*.twig` — Twig templates (layout, home, auth, dashboard, tickets)
- `public/app.js` — client-side JS handling auth/tickets
- `public/styles.css` — shared CSS (same rules as React/Vue implementations)

Accessibility & notes
- Semantic HTML and visible focus states are applied.
- Decorative SVGs are non-interactive to avoid blocking inputs.

Test credentials
- Any email + password will sign-in (mock auth). After signing in you will be redirected to the dashboard.

Known issues
- This version relies on client-side storage and does not persist across devices or browsers.
