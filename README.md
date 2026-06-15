# GANGSTER LOVE — E-commerce Landing Page

A production-grade streetwear e-commerce **landing page with a working shopping cart**, built for the brand **Gangster Love** — minimalist embroidered oversized tees where hardcore street aesthetics meet a little tenderness (those red hearts).

## ✨ Features

- **Distinctive streetwear landing page** — hero, scrolling marquee, lookbook, brand story, newsletter.
- **Working shopping cart** — slide-out drawer, size selection, quantity controls, live subtotal, and an item-count badge.
- **Persistent cart** — saved to `localStorage`, survives page reloads.
- **Fully responsive** — mobile-first, polished micro-interactions.
- **Zero build step** — plain HTML, CSS and vanilla JS. Just open `index.html`.

## 🧱 Tech stack

- HTML5
- CSS3 (+ Google Fonts)
- Vanilla JavaScript (cart state + `localStorage`)

No bundler, no framework, no install required.

## 🚀 Run locally

Just open `index.html` in your browser, or serve the folder:

```bash
# Python
python -m http.server 8000
# then visit http://localhost:8000

# or Node
npx serve .
```

## 📦 Project structure

```
.
├── index.html          # The landing page
├── css/styles.css      # Styles
├── js/app.js           # Cart logic + interactions
└── assets/products/    # Product photography
```

## 🛒 The catalog

| Product                      | Price   |
|------------------------------|---------|
| Gangster Love Tee — White    | $39.99  |
| Gangster Love Tee — Pink     | $39.99  |
| Gangster Love Tee — Black    | $44.99  |

> Checkout is a demo flow — no real payment is processed.

---

Built with [Claude Code](https://claude.com/claude-code) using the `frontend-design` skill.
