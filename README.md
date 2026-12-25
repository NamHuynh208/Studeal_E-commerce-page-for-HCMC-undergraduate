# Studeal

[![CI](https://github.com/NamHuynh208/Studeal_E-commerce-page-for-HCMC-undergraduate/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/NamHuynh208/Studeal_E-commerce-page-for-HCMC-undergraduate/actions/workflows/ci.yml)

A second-hand marketplace for university students in Ho Chi Minh City: textbooks, computers and study gear. The platform holds the payment until the buyer receives the item and charges a 2% fee.

**Live site:** https://studeal.namprojects.site (click *Vào chợ* to enter the market; demo accounts are built in). To look around without an account, open the [static demo](https://studeal.namprojects.site/demo/), which runs on sample data in your browser. The interface is in Vietnamese.

![Studeal home page](docs/home-page.png)

![Product detail page](docs/product.png)

## Features

- **Escrow payments**: the seller is paid only after the buyer confirms delivery.
- **Student verification**: password login plus an emailed OTP; `.edu.vn` addresses get a university badge.
- **Two-way anonymity**: buyers and sellers see only each other's alias and university.
- **Offers and messaging**: messages that contain contact details or push for off-platform payment are blocked by a rule-based filter combined with AI.
- **AI assistant**: finds listings and opens the right page through tool calling, and accepts image attachments.
- Light and dark themes, works on phones.

## Tech stack

| Part | Built with |
|---|---|
| Backend | Node.js, Express, sql.js (SQLite WASM), JWT, bcrypt, Nodemailer |
| Frontend | Hugo, Tailwind CSS, vanilla JavaScript |
| Infrastructure | Google Cloud VM, Nginx, PM2, Cloudflare, Resend |

## Run locally

Requires Node.js 18+ and Hugo Extended 0.158+.

```bash
cd frontend
hugo --gc --minify
cd ../backend
npm install
npm start
```

Open http://localhost:3001. The first run creates the database and loads sample data.

For environment variables, demo accounts and email setup, see [backend/README.md](backend/README.md).
