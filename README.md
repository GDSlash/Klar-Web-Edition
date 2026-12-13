<div align="center">

# ✦ Klar Web Edition

### A calmer, glassier way to explore the web.

A lightweight browser-style web interface built with **HTML, CSS, and vanilla JavaScript**.
Clean glass surfaces, a personal start page, familiar browser controls, and a search experience that's just getting started.

<br>

[![Live Demo](https://img.shields.io/badge/✦_Live_Demo-Open_Klar-b9d8ff?style=for-the-badge&labelColor=18202b)](https://gdslash.github.io/Klar-Web-Edition/)
[![Built with HTML](https://img.shields.io/badge/HTML-5-ea6c37?style=flat-square&logo=html5&logoColor=white)](https://developer.mozilla.org/docs/Web/HTML)
[![Built with CSS](https://img.shields.io/badge/CSS-3-397acb?style=flat-square&logo=css3&logoColor=white)](https://developer.mozilla.org/docs/Web/CSS)
[![Vanilla JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-f0d45a?style=flat-square&logo=javascript&logoColor=222)](https://developer.mozilla.org/docs/Web/JavaScript)

<br>

**[Open the live site](https://gdslash.github.io/Klar-Web-Edition/) · [Report a bug](https://github.com/GDSlash/Klar-Web-Edition/issues)**

</div>

---

## ✧ About Klar

Klar is an experimental, browser-inspired web project focused on a simple idea: browsing should feel comfortable, personal, and uncluttered.

Its interface uses translucent panels, soft borders, blurred glass surfaces, and a dark wallpaper-backed workspace. The project is intentionally dependency-free: there is no framework, package manager, or build step.

> **The goal:** a thoughtful browsing experience with a distinctive look—not another overloaded browser interface.

## ◈ Features

| Feature | Status |
| --- | --- |
| Tab bar and address bar | Working |
| Full-area iframe browsing | Working, subject to website embedding policies |
| Personal New Tab page | Working |
| Editable shortcut tiles | Working |
| Sidebar bookmarks and favicon icons | Working |
| Custom wallpaper | Working; stored locally in IndexedDB |
| Settings overlay | Working |
| Extensions overlay | Interface placeholder |
| Chatrooms shortcut | Embedded external page |
| Klar Search results interface | Preview only — no live search provider yet |
| Search query in the URL | Working |

### A personal New Tab

The start page includes a search field, customizable shortcuts, rotating quotes, and quick actions. Shortcut changes are saved in the browser and can be managed from the pencil button.

### A glassy browsing workspace

Klar keeps the browser controls, bookmarks, and browsing area together in one compact layout. Web pages are displayed in a full-size iframe inside the workspace.

### Settings that stay out of the way

Settings and Extensions open as modal overlays above the browser. The background is blurred and interaction with the rest of the page is blocked until the modal is closed.

### Klar Search — an early preview

New Tab searches open Klar's own results interface:

```text
assets/search.html?q=your+search+query
```

The page reads the `q` URL parameter and displays it in the heading and search field. It currently contains sample result cards for layout testing; **real web results are not connected yet**.

---

## ⌘ Project structure

```text
Klar-Web-Edition/
├── index.html
└── assets/
    ├── css/
    │   └── styles.css
    ├── js/
    │   └── scripts.js
    ├── img/
    │   └── .gitkeep
    ├── newtab.html
    └── search.html
```

| File | Purpose |
| --- | --- |
| `index.html` | Main browser interface and modal containers |
| `assets/css/styles.css` | Shared styling for the browser, New Tab, and Search |
| `assets/js/scripts.js` | Tabs, navigation, bookmarks, wallpaper storage, and modal logic |
| `assets/newtab.html` | New Tab page, loaded inside the browsing iframe |
| `assets/search.html` | Search results preview, loaded with a query parameter |
| `assets/img/` | Home for project images and other visual assets |

The New Tab and Search pages reuse the same stylesheet. Klar's local iframe pages communicate with the main interface using `postMessage`; the parent checks the iframe origin, source window, and local page path before accepting navigation requests.

## 🚀 Run it locally

Klar is a static site. You don't need to install dependencies or compile anything.

**Option 1 — Python**

From the repository folder, run:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

**Option 2 — VS Code**

Open the repository folder in Visual Studio Code and use a local server extension such as Live Server.

> Use a local HTTP server rather than opening `index.html` directly with `file://`. The project uses same-origin iframe messaging and browser storage, which are designed to run from a served origin.

## 🛠️ Customization

Most visual changes belong in the shared stylesheet:

```text
assets/css/styles.css
```

The main browser behavior lives in:

```text
assets/js/scripts.js
```

New Tab and Search have their own markup and page-specific scripts, but their visual styling should continue to use the shared CSS file.

## ⚠️ Current limitations

Klar Web Edition is a web app running inside your existing browser. It is not a standalone browser engine and does not replace Chrome, Firefox, or another installed browser.

- **Iframe restrictions:** some websites send security headers that prevent them from being embedded. Klar cannot bypass those restrictions.
- **Search is not live yet:** the results page is a visual prototype with sample content, not a connected search engine.
- **Extensions are not implemented:** the Extensions overlay is currently an empty-state screen.
- **Browser integration is limited:** features such as native downloads, full browser history, password management, and extension APIs are not implemented.
- **Local data stays local:** bookmarks and shortcuts use browser storage, while custom wallpapers use IndexedDB. Clearing site data can remove them.

## 🗺️ What's next?

Some ideas for the project's next stages:

- [ ] Connect Klar Search to a real search provider or index.
- [ ] Add functional search category filters.
- [ ] Design a useful empty state for searches with no query.
- [ ] Expand bookmark and shortcut organization.
- [ ] Develop a real extension model and management experience.
- [ ] Keep refining responsive layouts and accessibility.

This list is a direction for the project, not a promise that every item is already implemented.

---

## 🤝 Contributing

Found a bug or have an idea? Open an [issue](https://github.com/GDSlash/Klar-Web-Edition/issues) with details and, when possible, steps to reproduce it.

For code changes, fork the repository, create a branch, and submit a pull request.

## 📄 License

No license has been added to this repository yet. Until one is chosen, the source remains subject to its default copyright terms; public visibility does not by itself grant permission to reuse or redistribute it.

---

<div align="center">

### Made to keep browsing simple.

**Klar Web Edition** · [GitHub](https://github.com/GDSlash/Klar-Web-Edition) · [Live Demo](https://gdslash.github.io/Klar-Web-Edition/)

<sub>Built with a little glass, a little code, and a lot of curiosity. ✦</sub>

</div>
