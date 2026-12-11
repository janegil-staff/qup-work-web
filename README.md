# Qup Work – Web

The website for **Qup Work**: the public front page and sign-up, and the pages people reach from Qup Work's emails – accepting an invite, answering a quote, and paying an invoice. The office's web app grows here in the next steps.

| Repository | What it is |
| --- | --- |
| [qupwork-api](https://github.com/janegil-staff/qupwork-api) | The API |
| [qupwork-app](https://github.com/janegil-staff/qupwork-app) | The iPhone and Android app |
| **qupwork-web** (this one) | The website and the office's web app |

Built step by step; this is step 11 of the plan.

## What's in it

- **Front page:** what Qup Work does, how it works, the price and the apps. Norwegian and English, chosen from the browser and switchable.
- **Sign-up:** a company registers and its owner is signed in, with 30 days' trial. **Sign-in** for the office (workers use the app).
- **Invites:** the link in the invite email lets a new colleague choose a password. Workers are shown the app; the office goes on to the web app.
- **Quotes:** the customer sees the quote with lines, VAT and total, downloads the PDF, and accepts (with their name) or declines (with a reason) – without signing in.
- **Invoices:** the customer sees what to pay, the account number and KID, downloads the PDF, and can pay by card through Stripe Checkout. Back from Stripe, a thank-you.
- **Privacy policy**, which the app stores require.

The office's web app, under `/app` (owner and office; workers are pointed to the app):

- **Overview:** today's jobs, what is under way, jobs still without a time, and the trial days left.
- **Planning:** the week as a board, a row per worker and a column per day. Jobs that run over several days show on each day. Click an empty cell to make a job for that person on that day. Jobs without a time are listed underneath.
- **Jobs:** a list with search and a status filter; making and changing a job (customer, time, people, priority, address). A warning when someone is already booked at that time. Moving a job along (plan, start, finish, cancel with a reason), and seeing what the workers logged: checklist, hours, materials, notes, photos and the customer's signature. Download the work report as a PDF or email it to the customer.
- **Customers:** a list with search, making and changing customers, their jobs, archiving, and deleting customers that have no jobs.
- **People:** invite workers and office staff, resend or withdraw invites. The owner can change roles and turn people off.
- **Quotes:** write a quote with lines and live totals, send it (by email, or share the link), and record the customer's answer if it came by phone. An accepted quote becomes a job, and can be invoiced at its fixed price.
- **Invoices:** make an invoice from finished jobs (their hours and materials), from an accepted quote, and/or your own lines. Send it with number, KID and due date; remind, mark as paid, or credit it with a credit note. Outstanding and overdue totals at the top; overdue invoices also on the overview.
- **Settings:** the company's details, invoicing (bank account, hourly rate, days to pay, VAT, KID), card payments through Stripe Connect, the Qup Work subscription (Stripe Checkout and the billing portal), and your own profile. Only the owner can change the company, its invoicing and its payments.

The links in the API's emails and Stripe's return addresses (`/quotes/:id`, `/invoices/:id`, `/settings/…`) redirect to these pages.

All times are Norwegian time (Europe/Oslo), also across the summer-time changes.

## How it fits together

The browser only talks to this website. Its server calls the API (`API_URL`) – from server components and server actions – so the API's address stays private and no CORS is needed. PDFs are passed through.

Signing in keeps two **httpOnly cookies** that the browser's JavaScript can't read: the 15-minute access token and the 30-day refresh token. `src/proxy.js` (Next.js 16's name for middleware) renews the access token before pages under `/app` load, and sends visitors without a session to sign-in.

Because every call reaches the API from this server's IP, the website passes each visitor's IP along with a shared secret (`WEB_SERVER_KEY`, the same in both), so the API's sign-in limits count each visitor on their own and nobody can fake an IP.

Links with tokens (`/quote/…`, `/pay/…`, `/invite/…`) send no referrer, and no page can be put in a frame.

## Built with

Next.js 16 (App Router, server actions, proxy) · React 19 · Tailwind CSS 4 · plain JavaScript

## Run it

```bash
cp .env.example .env    # API_URL, WEB_SERVER_KEY …
npm install
npm run dev             # http://localhost:3000, with qupwork-api running
```

In qupwork-api's `.env`, `WEB_URL` should be this site's address (links in emails and back from Stripe), and `WEB_SERVER_KEY` the same as here.

## Settings

| Setting | What it does |
| --- | --- |
| `API_URL` | Where qupwork-api runs, seen from this server |
| `WEB_SERVER_KEY` | The same secret as in the API, for per-visitor limits |
| `QUPWORK_PRICE` | The price on the front page and the subscription page (kr per month, excl. VAT). Keep it the same as the Stripe price. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | The contact address on the privacy page and in the footer |
| `NEXT_PUBLIC_APP_STORE_URL`, `NEXT_PUBLIC_PLAY_STORE_URL` | The app in the stores; the buttons say "coming soon" until set |

## Checks

```bash
npm test        # formatting, tokens, language choice, both languages complete, Oslo time, the week board, and money
npm run build
```

## Project layout

```
src/app/               pages: front page, register, login, invite, welcome, quote, pay, privacy
src/app/actions.js     every public form posts here (server actions)
src/app/app/           the office: overview, plan, jobs, customers, quotes, invoices, people, settings; actions.js and money-actions.js
src/proxy.js           renews the sign-in before /app pages
src/components/        header, footer, language switch, form pieces, the line editor, quote, invoice, job and customer forms
src/lib/               the API caller, session cookies, language, formatting, money, Oslo time, texts (dict/), privacy policy
test/                  Node tests for the plain parts
```

---

© Qup DA. All rights reserved.
