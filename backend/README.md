# Studeal Backend

Marketplace for used textbooks and student gear at universities in Ho Chi Minh City.
Built with **Node.js + Express + sql.js** (SQLite on WASM, no C++ compilation needed), with escrow and a **2%** platform fee.

---

## 1. Quick start

```bash
cd backend
npm install
npm start
```

Open **http://localhost:3001**

`npm start` runs `node server.js`. For auto-reload use `npm run dev`.

Requires **Node.js >= 18** (tested on Node v24, Windows 11).

On first run the app creates `backend/data/studeal.sqlite` and loads sample data.

---

## 2. Demo accounts

Shared password: **`123456`**

| Email | Role |
|---|---|
| `xxxxxxxxxx@student.hcmus.edu.vn` | Seller, University of Science student (verified) |
| `xxxxxxxx@gm.uit.edu.vn` | Seller, University of Information Technology student (verified) |
| `nguyenvana@gmail.com` | Buyer |

> **Login:** enter email → receive a 6-digit OTP → enter the OTP.
> Demo accounts use the fixed OTP `246810` (shown on screen). Newly registered accounts always receive a real OTP by email; registering with a `*.edu.vn` address verifies the student automatically once the OTP is entered.

---

## 3. `.env` configuration

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3001` | Port for the API and frontend |
| `DEMO_MODE` | `true` | `true` enables the API that resets sample data. It no longer affects OTPs |
| `SAMPLE_MARKET` | `true` | Loads the sample market (`backend/seed-market.js`: 38 simulated users, 66 listings, 29 of them sold with orders and wallets) once, when it is missing from the DB; `false` disables it. Sample accounts have random passwords and cannot be logged into |
| `DEMO_ACCOUNT_OTP` | `246810` | Fixed OTP for the 3 demo accounts only (no email sent). All other accounts receive a real OTP by email |
| `JWT_SECRET` | (sample string) | **Change before deploying** |
| `EMAIL_USER` | `resend` | SMTP user (always `resend` for Resend) |
| `EMAIL_APP_PASSWORD` | (empty) | Resend API key (`re_...`) |
| `OTP_EXPIRES_MINUTES` | `5` | OTP lifetime |
| `PLATFORM_FEE_PERCENT` | `2` | Platform fee (%) |
| `VIP_FEE` | `15000` | Fee for boosting a listing to VIP (VND) |
| `OPENAI_API_KEY` | (empty) | Key for the AI assistant `/api/chat`; if empty the assistant returns 503 |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | OpenAI-compatible API (chat completions + tool calling) |
| `OPENAI_MODEL` | `gpt-6.2-sol` | Assistant model |
| `OPENAI_MODERATION_MODEL` | `gpt-6-luna` | Moderates buyer-seller messages (AI layer); if empty only the rule filter runs |
| `OPENAI_FALLBACK_MODEL` | `gpt-6-luna` | Used for 30 minutes when the main model runs out of tokens or quota; empty disables it |
| `AI_RATE_LIMIT` | `20` | Maximum questions per IP per 10 minutes |
| `DB_FILE` | `./data/studeal.sqlite` | Database file |
| `UPLOAD_DIR` | `./uploads` | Uploaded images folder |
| `FRONTEND_DIR` | `../frontend/public` | Static frontend folder |

### Sending real email from `@studeal.namprojects.site` (Resend SMTP)

1. Create an account at https://resend.com → **Domains → Add Domain** → `studeal.namprojects.site`.
2. Resend lists the DNS records (MX + TXT SPF on `send.studeal`, TXT DKIM on `resend._domainkey.studeal`).
   Add exactly those records in **Cloudflare DNS** for `namprojects.site` (**DNS only**, proxy off) → click **Verify**.
3. Adding DMARC is recommended: TXT `_dmarc.studeal` = `v=DMARC1; p=none;`
4. **API Keys → Create** (*Sending access*), then fill in `.env`:
   ```env
   EMAIL_HOST=smtp.resend.com
   EMAIL_PORT=465
   EMAIL_SECURE=true
   EMAIL_USER=resend
   EMAIL_APP_PASSWORD=re_xxxxxxxxxxxxxxxx
   EMAIL_FROM=Studeal <no-reply@studeal.namprojects.site>
   DEMO_MODE=false
   ```
5. Restart the server; the log should show `[email] SMTP sẵn sàng` (SMTP ready).
   (If `EMAIL_USER`/`EMAIL_APP_PASSWORD` are empty, only demo accounts can log in.)

### Receiving email at `@studeal.namprojects.site` (Cloudflare Email Routing)

1. Cloudflare → `namprojects.site` → **Email → Email Routing** → enable it for the subdomain `studeal.namprojects.site`
   (Cloudflare adds the subdomain's MX/SPF records).
2. **Destination addresses** → add a personal Gmail address and click the link in the verification email.
3. **Routing rules** → create `hello@studeal.namprojects.site` (and `support@`…) → *Send to* that Gmail address.
   Enable **Catch-all** to receive mail for every address.
4. To reply from the domain address in Gmail: **Gmail → Settings → Accounts → Send mail as** →
   SMTP `smtp.resend.com`, port 465, user `resend`, password = Resend API key.

> Email Routing and Resend both add MX records, but Resend uses `send.studeal` and Email Routing uses `studeal`, so they do not conflict.

---

## 4. Core business rules

- **Student verification:** only `*.edu.vn` addresses are accepted; the university is detected from the domain (`hcmus.edu.vn` → `SV ĐH KHTN`, `uit.edu.vn` → `SV ĐH CNTT`, ...). Only verified students can post listings.
- **Listings:** title, description, price, condition, category, image (upload or URL) and delivery method (meetup / ship / the University of Science campus route). Optional **VIP for 15,000 VND** moves a listing to the top.
- **Product list:** returns only `AVAILABLE` listings, VIP first. Seller email and phone are hidden; only an **anonymous alias** and university badge are shown.
- **Offers:** `ACCEPT` / `REJECT` only. An accepted offer becomes the checkout price.
- **Vouchers:**
  - `STUDEAL50`: 20% off, up to 50,000 VND
  - `KHTNFREE`: flat 15,000 VND off
  - `TANSV2026`: 10% off
- **Payment (escrow):** placing an order marks the product `SOLD` immediately and the money is `HOLDING`.
- **Confirming receipt:** the order becomes `COMPLETED`, the **2%** platform fee is deducted and **98%** goes to the seller's wallet.

---

## 5. API

All endpoints are under `/api`. Endpoints that require login use this header:

```
Authorization: Bearer <token>
```

### System
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Status and record counts |

### Authentication
| Method | Endpoint | Main body |
|---|---|---|
| POST | `/api/auth/register` | `{ name, email, password, accept_terms: true }`. Missing `accept_terms` → 400. Stores `terms_version` (= `TERMS_VERSION` in server.js) and `terms_accepted_at` |
| POST | `/api/auth/login` | `{ email, password }` → sends an OTP |
| POST | `/api/auth/verify-otp` | `{ email, otp }` → returns `token` |
| POST | `/api/auth/resend-otp` | `{ email }` |
| POST | `/api/auth/verify-student` | `{ student_email }` (login required) |
| GET | `/api/auth/me` | Profile and wallet (login required) |

### Products
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | `AVAILABLE` listings; supports `?q=&category=&school=&sort=` |
| GET | `/api/products/:id` | Details |
| GET | `/api/products/my` | My listings (login required) |
| `DELETE` | `/api/products/:id` | Seller deletes their own listing (soft delete, `status = DELETED`). Only `AVAILABLE` listings; a sold one returns 409, someone else's returns 403. PENDING/ACCEPTED offers on it become REJECTED |
| POST | `/api/products` | Create a listing (login and student verification required), `multipart/form-data` with an `image` field or `image_url`. The first listing needs `accept_seller_terms=1` (missing → 400 `SELLER_TERMS_REQUIRED`), after which `seller_terms_accepted_at` is stored. `/api/auth/me` returns `terms_accepted` and `seller_terms_accepted` |

### Offers
| Method | Endpoint | Main body |
|---|---|---|
| POST | `/api/offers` | `{ product_id, offer_price }` |
| GET | `/api/offers/my` | Offers sent and received |
| POST | `/api/offers/:id/respond` | `{ status: "ACCEPT" \| "REJECT" }` |

### Vouchers
| Method | Endpoint | Main body |
|---|---|---|
| GET | `/api/vouchers` | List of vouchers |
| POST | `/api/vouchers/apply` | `{ code, amount }` → discount amount |

### Orders and escrow
| Method | Endpoint | Main body |
|---|---|---|
| POST | `/api/orders/checkout` | `{ product_id, offer_id?, delivery_method, delivery_detail?, voucher_code? }` |
| GET | `/api/orders/my` | Purchases and sales |
| GET | `/api/orders/:id` | Order details |
| POST | `/api/orders/:id/confirm-received` | Confirm receipt → pays out to the seller's wallet |

### Buyer-seller messages (token required)
| Method | Endpoint | Main body |
|---|---|---|
| POST | `/api/conversations` | `{ product_id }` → opens or returns the conversation with the seller (you cannot message your own listing; a sold listing can be opened only by its buyer) |
| GET | `/api/conversations` | Conversations with `unread` |
| GET | `/api/conversations/:id/messages?after=` | Messages (the two parties only); marks them as read |
| POST | `/api/conversations/:id/messages` | `{ body }`. Messages with phone numbers, emails, social accounts, personal data or requests for off-platform transfers, deposits or cash are blocked: 422 `{ error, details: { blocked, reason } }`. The rule layer `findContactInfo` runs first, then the AI layer `aiModerateMessage` (if the AI fails, the message goes through). Maximum 20 messages per minute |

### AI assistant
| Method | Endpoint | Main body |
|---|---|---|
| POST | `/api/chat` | `{ messages: [{ role, content }], image?: dataURL, context?: { path, title, product_id, view } }` → `{ reply, products, action, saved }`. With a token, history is used and saved per account (40 messages, images not stored); without one, the `messages` sent by the browser are used. The bot calls tools to search active listings, shows suggestion cards and returns an `action` (`open_product`, `open_sell`, `open_login`, `open_orders`) that the UI uses to open a page |
| GET | `/api/chat/history` | The account's chat history (token required) |
| DELETE | `/api/chat/history` | Deletes the chat history (token required) |

### Errors
Errors are returned as JSON `{ "error": "..." }` with a matching HTTP status (400/401/403/404/409/500).

---

## 6. Frontend

The server also serves the static folder `../frontend/public` at `/`:

- `GET /` → `frontend/public/index.html`
- `GET /assets/*` → CSS/JS
- `GET /uploads/*` → uploaded images

The site is built with **Hugo** into `frontend/public` (or another folder set through `FRONTEND_DIR`) and shares port 3001.

---

## 7. Folder structure

```
backend/
├── server.js            # The whole API, schema, seed, escrow, static files
├── package.json
├── .env                 # Configuration (not committed)
├── .gitignore
├── data/
│   └── studeal.sqlite   # Created on first run
├── uploads/             # Uploaded product images
└── README.md

frontend/public/
├── index.html
└── assets/
    ├── styles.css
    └── app.js
```

---

## 8. Resetting to sample data

Stop the server, delete the database and start again:

```powershell
Stop-Process -Name node -Force        # or Ctrl+C in the running terminal
Remove-Item backend/data/studeal.sqlite -Force
Remove-Item backend/uploads/* -Force   # optional: delete test images
cd backend
npm start
```

The server recreates the database and loads **3 demo accounts, 8 products (2 VIP) and 3 vouchers**, plus the sample market unless `SAMPLE_MARKET=false`.

---

## 9. Deployment notes

- Change `JWT_SECRET` to a strong random string.
- Set `DEMO_MODE=false` and configure Resend SMTP (section 3).
- The 15,000 VND VIP fee is **displayed and recorded** with the listing, but **no real money is charged** in this demo version.
- `sql.js` keeps the database in memory and writes it to disk after each change. That suits a demo or coursework, not heavy load.
