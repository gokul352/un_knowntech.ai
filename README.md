# un_knowntech.ai — Student AI Full-Marks Toolkit

Responsive HTML5 / CSS3 / JavaScript resource page for the **Student AI Full-Marks Toolkit PDF**, branded for **un_knowntech.ai**.

- Instagram: https://www.instagram.com/un_knowntech.ai
- WhatsApp: +91 8075 226 921

## Features

- Light (Pearl) and Dark themes, saved in `localStorage`
- Responsive layout with mobile menu drawer
- Share button, PDF preview / download modal, Copy Prompt buttons
- Contact popup with Call, WhatsApp, Email and Instagram
- No build step, no dependencies

## Project structure

```text
├── index.html
├── css/styles.css
├── js/main.js
├── assets/
│   ├── logo/        # logo-mark.png, favicon.png, apple-touch-icon.png, logo svg
│   └── docs/        # Student AI Full-Marks Guide PDF
├── .nojekyll
└── README.md
```

## Run locally

Open `index.html` in a browser, or run a small server:

```bash
python -m http.server 8080
```

then visit http://localhost:8080

## Deploy on GitHub Pages

1. Push this repository to GitHub (branch `main`).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then **Save**.
4. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.
