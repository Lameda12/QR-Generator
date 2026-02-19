# ✨ QR Code Generator

> **Paste. Generate. Done.** — Turn any URL into a scannable QR code in seconds.

A minimal, pretty QR code generator built with **Next.js**, **React**, and a little help from **Claude**. Fun to see what AI-assisted code looks like in the wild. 🧑‍💻

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript)

---

## What it does

- **Paste or type a URL** — Hit Enter or paste; QR generates instantly.
- **Customize** — Size (Small → XL), error correction (L/M/Q/H), and **custom colors** for the QR and background.
- **Download** — PNG or SVG, one click.
- **Copy** — Copy the QR image to clipboard (where supported).
- **Dark, glassy UI** — Easy on the eyes.

No backend, no API keys. Everything runs in the browser.

---

## Quick start

```bash
# install
npm install

# run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and paste a link.

---

## Tech stack

| Thing        | What we use        |
|-------------|--------------------|
| Framework   | Next.js 16 (App Router) |
| UI          | React 19, Tailwind CSS 4 |
| QR logic    | [qrcode](https://www.npmjs.com/package/qrcode) |
| Icons       | [lucide-react](https://lucide.dev) |
| Toasts      | [react-hot-toast](https://react-hot-toast.com) |

---

## Scripts

| Command       | Description        |
|---------------|--------------------|
| `npm run dev` | Start dev server   |
| `npm run build` | Production build |
| `npm run start` | Run production build |
| `npm run lint` | Run ESLint         |

---

## Deploy

This is a standard Next.js app. Deploy to [Vercel](https://vercel.com) (or any Node host) by connecting your repo and using the default build settings.

---

## Origin story

Project scaffold and features were built with **Claude**. If you’re curious how an AI-assisted app is structured, this repo is a nice small example — one main component, clear state, and no extra complexity.

---

## License

MIT — use it, change it, ship it.
