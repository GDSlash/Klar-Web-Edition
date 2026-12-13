
    window.addEventListener('beforeunload', function (e) {
      e.preventDefault();
      e.returnValue = ''; // Required for Chrome and older browsers
    });
    (() => {
      "use strict";

      // App constants and locally persisted state.
      const DEFAULT_WALLPAPER = "https://wallpapercave.com/wp/wp2038196.jpg";
      const CHATROOMS_URL = "https://cdn.jsdelivr.net/gh/cherriunblocked/svg@latest/index.svg#/chat";
      const PRESENTATION_URL = "https://docs.google.com/presentation/d/e/2PACX-1vQsMPCfBPGQ8G6xCDVz2CLBaSPVqk5-ePFVFGg0L9pN63eiLNNohDlYSABdfNUZ4UEcJbvQt8b8IAmc/pubembed";
      const PINWHEEL_IMAGE = "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Google_Photos_icon_%282013%E2%80%932015%29.svg/960px-Google_Photos_icon_%282013%E2%80%932015%29.svg.png";
      const NEWTAB_URL = "assets/newtab.html";
      const SEARCH_URL = "assets/search.html";
      const KEYS = {
        bookmarks: "klar.bookmarks.v1",
        shortcuts: "klar.shortcuts.v1",
        lastQuote: "klar.lastQuote.v1"
      };
      const DEFAULT_SHORTCUTS = [
        { label: "Wikipedia", url: "https://www.wikipedia.org/" },
        { label: "YouTube", url: "https://www.youtube.com/" },
        { label: "Reddit", url: "https://www.reddit.com/" },
        { label: "GitHub", url: "https://github.com/" },
        { label: "DuckDuckGo", url: "https://duckduckgo.com/" },
        { label: "Qwant", url: "https://www.qwant.com/" },
        { label: "MDN", url: "https://developer.mozilla.org/" },
        { label: "BBC", url: "https://www.bbc.com/" },
        { label: "Internet Archive", url: "https://archive.org/" },
        { label: "Wikimedia", url: "https://commons.wikimedia.org/" }
      ];
      const QUOTES = [
        "Great things are done by a series of small things brought together. — Vincent van Gogh",
        "The secret of getting ahead is getting started. — Mark Twain",
        "It always seems impossible until it’s done. — Nelson Mandela",
        "Simplicity boils down to two steps: identify the essential, eliminate the rest. — Leo Babauta",
        "The future depends on what you do today. — Mahatma Gandhi",
        "In the middle of difficulty lies opportunity. — Albert Einstein",
        "A journey of a thousand miles begins with a single step. — Lao Tzu",
        "Nothing will work unless you do. — Maya Angelou"
      ];

      const $ = (selector, root = document) => root.querySelector(selector);
      const tabsEl = $("#tabs");
      const addressBar = $("#addressBar");
      const bookmarkToggle = $("#bookmarkToggle");
      const pageHost = $("#pageHost");
      const bookmarkList = $("#bookmarkList");
      const toast = $("#toast");
      const settingsDialog = $("#settingsDialog");
      const settingsContent = $("#settingsContent");
      const extensionsDialog = $("#extensionsDialog");
      const extensionsContent = $("#extensionsContent");
      let tabs = [{ id: makeId(), url: "klar://newtab", title: "New Tab" }];
      let activeTabId = tabs[0].id;
      let shortcuts = loadJSON(KEYS.shortcuts, DEFAULT_SHORTCUTS);
      let bookmarks = loadJSON(KEYS.bookmarks, []);
      let toastTimer = 0;

      function makeId() {
        return (globalThis.crypto && crypto.randomUUID)
          ? crypto.randomUUID()
          : String(Date.now()) + Math.random().toString(36).slice(2);
      }
      function loadJSON(key, fallback) {
        try {
          const value = JSON.parse(localStorage.getItem(key));
          return value === null ? structuredCloneSafe(fallback) : value;
        } catch { return structuredCloneSafe(fallback); }
      }
      function structuredCloneSafe(value) {
        return JSON.parse(JSON.stringify(value));
      }
      function saveJSON(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); }
        catch { showToast("Could not save this setting in local storage."); }
      }
      function showToast(message) {
        toast.textContent = message;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
      }
      function activeTab() { return tabs.find(tab => tab.id === activeTabId) || tabs[0]; }
      function tabTitle(url) {
        const labels = {
          "klar://newtab": "New Tab",
          "klar://settings": "Settings",
          "klar://extensions": "Extensions",
          "klar://links": "Presentation",
          "klar://chatrooms": "Chatrooms"
        };
        if (labels[url]) return labels[url];
        try { return new URL(url).hostname.replace(/^www\./, "") || url; }
        catch { return url; }
      }
      function updateTab(tab, url) {
        tab.url = url;
        tab.title = tabTitle(url);
        if (tab.id === activeTabId) {
          addressBar.value = url;
          updateBookmarkButton();
        }
        renderTabs();
      }

      // Validate and normalize URLs; plain search text is sent to Qwant.
      function normalizeUrl(raw) {
        const value = String(raw || "").trim();
        if (!value) return null;
        if (/^klar:\/\/(newtab|settings|extensions|links|chatrooms)\/?$/i.test(value)) {
          const route = value.toLowerCase().replace(/\/$/, "");
          return route;
        }
        if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
          try {
            const parsed = new URL(value);
            if (parsed.protocol === "http:" || parsed.protocol === "https:") return parsed.href;
            return null;
          } catch { return null; }
        }
        const looksLikeUrl = /^(localhost|[\w-]+(\.[\w-]+)+)(:\d+)?([/?#].*)?$/i.test(value);
        if (looksLikeUrl) {
          try { return new URL("https://" + value).href; }
          catch { return null; }
        }
        return "https://www.qwant.com/?q=" + encodeURIComponent(value);
      }
      function navigate(raw) {
        const destination = normalizeUrl(raw);
        if (!destination) {
          showToast("Enter a valid web address or search phrase.");
          return;
        }
        if (destination === "klar://settings") {
          openSettingsModal();
          return;
        }
        if (destination === "klar://extensions") {
          openExtensionsModal();
          return;
        }
        updateTab(activeTab(), destination);
        renderPage();
      }
      function navigateNewTab(url = "klar://newtab") {
        const tab = { id: makeId(), url, title: tabTitle(url) };
        tabs.push(tab);
        activeTabId = tab.id;
        renderTabs();
        renderPage();
      }

      // Tab bar and address bar events.
      function renderTabs() {
        tabsEl.replaceChildren();
        tabs.forEach(tab => {
          const button = document.createElement("div");
          button.className = "tab" + (tab.id === activeTabId ? " active" : "");
          button.setAttribute("role", "tab");
          button.setAttribute("aria-selected", tab.id === activeTabId ? "true" : "false");
          button.setAttribute("tabindex", tab.id === activeTabId ? "0" : "-1");
          button.title = tab.title;
          const label = document.createElement("span");
          label.className = "tab-title";
          label.textContent = tab.title;
          button.append(label);
          const close = document.createElement("button");
          close.className = "tab-close";
          close.type = "button";
          close.textContent = "×";
          close.setAttribute("aria-label", "Close " + tab.title);
          close.disabled = tabs.length === 1;
          close.addEventListener("click", event => {
            event.stopPropagation();
            closeTab(tab.id);
          });
          button.append(close);
          button.addEventListener("click", () => {
            activeTabId = tab.id;
            addressBar.value = tab.url;
            renderTabs();
            renderPage();
          });
          button.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              button.click();
            }
          });
          tabsEl.append(button);
        });
      }
      function closeTab(id) {
        if (tabs.length <= 1) return;
        const index = tabs.findIndex(tab => tab.id === id);
        if (index < 0) return;
        tabs.splice(index, 1);
        if (activeTabId === id) {
          activeTabId = tabs[Math.max(0, index - 1)].id;
          addressBar.value = activeTab().url;
          renderPage();
        }
        renderTabs();
      }
      $("#newTabButton").addEventListener("click", () => navigateNewTab());
      addressBar.addEventListener("keydown", event => {
        if (event.key === "Enter") {
          event.preventDefault();
          navigate(addressBar.value);
          addressBar.blur();
        }
        if (event.key === "Escape") {
          addressBar.value = activeTab().url;
          addressBar.blur();
        }
      });

      // Bookmark persistence, sidebar icons, and the address-bar star.
      function isBookmarked(url) { return bookmarks.some(item => item.url === url); }
      function updateBookmarkButton() {
        const saved = isBookmarked(activeTab().url);
        bookmarkToggle.textContent = saved ? "★" : "☆";
        bookmarkToggle.classList.toggle("bookmarked", saved);
        bookmarkToggle.setAttribute("aria-label", saved ? "Remove bookmark" : "Bookmark this page");
        bookmarkToggle.title = saved ? "Remove bookmark" : "Bookmark this page";
      }
      bookmarkToggle.addEventListener("click", () => {
        const tab = activeTab();
        if (isBookmarked(tab.url)) {
          bookmarks = bookmarks.filter(item => item.url !== tab.url);
          showToast("Bookmark removed.");
        } else {
          bookmarks.push({ url: tab.url, title: tab.title });
          showToast("Bookmark saved.");
        }
        saveJSON(KEYS.bookmarks, bookmarks);
        renderBookmarks();
        updateBookmarkButton();
      });
      function faviconUrl(url) {
        try {
          const parsed = new URL(url);
          if (parsed.protocol === "http:" || parsed.protocol === "https:") {
            return "https://www.google.com/s2/favicons?domain=" + encodeURIComponent(parsed.hostname) + "&sz=64";
          }
        } catch {}
        return "";
      }
      function renderBookmarks() {
        bookmarkList.replaceChildren();
        bookmarks.forEach((item, index) => {
          const button = document.createElement("button");
          button.className = "bookmark-button";
          button.type = "button";
          button.title = item.title || item.url;
          button.setAttribute("aria-label", "Open bookmark: " + (item.title || item.url));
          const iconUrl = faviconUrl(item.url);
          if (iconUrl) {
            const image = document.createElement("img");
            image.src = iconUrl;
            image.alt = "";
            image.loading = "lazy";
            image.addEventListener("error", () => {
              image.remove();
              button.textContent = "🔖";
            }, { once: true });
            button.append(image);
          } else {
            button.textContent = "🔖";
          }
          button.addEventListener("click", () => navigate(item.url));
          button.dataset.index = String(index);
          bookmarkList.append(button);
        });
      }

      // Live 24-hour clock in the sidebar.
      function updateClock() {
        $("#clock").textContent = new Intl.DateTimeFormat(undefined, {
          hour: "2-digit", minute: "2-digit", hour12: false
        }).format(new Date());
      }
      updateClock();
      setInterval(updateClock, 1000);

      // Wallpaper persistence uses IndexedDB so larger local images don't fill localStorage.
      const wallpaperRequest = indexedDB.open("klar-local-assets", 1);
      wallpaperRequest.onupgradeneeded = () => {
        const db = wallpaperRequest.result;
        if (!db.objectStoreNames.contains("assets")) db.createObjectStore("assets");
      };
      wallpaperRequest.onsuccess = () => {
        const db = wallpaperRequest.result;
        const transaction = db.transaction("assets", "readonly");
        const request = transaction.objectStore("assets").get("wallpaper");
        request.onsuccess = () => {
          if (request.result) document.documentElement.style.setProperty("--wallpaper", `url("${request.result}")`);
        };
      };
      wallpaperRequest.onerror = () => {};
      function saveWallpaper(dataUrl) {
        const request = indexedDB.open("klar-local-assets", 1);
        request.onsuccess = () => {
          const db = request.result;
          const transaction = db.transaction("assets", "readwrite");
          transaction.objectStore("assets").put(dataUrl, "wallpaper");
          transaction.oncomplete = () => {
            document.documentElement.style.setProperty("--wallpaper", `url("${dataUrl}")`);
            refreshNewTabWallpaper();
            showToast("Wallpaper saved on this device.");
          };
          transaction.onerror = () => showToast("Could not save this wallpaper.");
        };
        request.onerror = () => showToast("Local wallpaper storage is unavailable.");
      }
      function restoreWallpaper() {
        const request = indexedDB.open("klar-local-assets", 1);
        request.onsuccess = () => {
          const db = request.result;
          const transaction = db.transaction("assets", "readwrite");
          transaction.objectStore("assets").delete("wallpaper");
          transaction.oncomplete = () => {
            document.documentElement.style.setProperty("--wallpaper", `url("${DEFAULT_WALLPAPER}")`);
            refreshNewTabWallpaper();
            showToast("Default wallpaper restored.");
          };
        };
      }

      // Page rendering: internal routes stay in Klar; ordinary pages use an iframe.
      function clearPage() {
        pageHost.replaceChildren();
      }

      function renderPage() {
        clearPage();
        const tab = activeTab();
        addressBar.value = tab.url;
        updateBookmarkButton();

        if (tab.url === "klar://settings") {
          renderFrame(NEWTAB_URL, "New Tab");
          openSettingsModal();
          return;
        }
        if (tab.url === "klar://extensions") {
          renderFrame(NEWTAB_URL, "New Tab");
          openExtensionsModal();
          return;
        }

        switch (tab.url) {
          case "klar://newtab":
            renderFrame(NEWTAB_URL, "New Tab");
            return;
          case "klar://links":
            renderFrame(PRESENTATION_URL, "Klar presentation");
            return;
          case "klar://chatrooms":
            renderFrame(CHATROOMS_URL, "Chatrooms");
            return;
          default:
            renderFrame(tab.url, "Web page");
        }
      }

      function renderFrame(url, title) {
        const frame = document.createElement("iframe");
        frame.className = "browser-frame";
        frame.title = title;
        frame.referrerPolicy = "no-referrer";
        frame.allow = "fullscreen; clipboard-read; clipboard-write";
        frame.src = url;
        pageHost.append(frame);
      }

      // Only Klar's own New Tab and Search iframes may request browser navigation.
      window.addEventListener("message", event => {
        const frame = pageHost.querySelector("iframe");
        if (
          event.origin !== window.location.origin ||
          !frame ||
          event.source !== frame.contentWindow
        ) return;

        let framePath = "";
        try { framePath = new URL(frame.src, window.location.href).pathname; } catch {}
        const isKlarPage =
          framePath.endsWith("/assets/newtab.html") ||
          framePath.endsWith("/assets/search.html");
        if (!isKlarPage) return;

        const message = event.data;
        if (!message || !["klar-newtab", "klar-search"].includes(message.source)) return;
        if (message.type === "navigate" && typeof message.value === "string") {
          navigate(message.value);
        } else if (message.type === "open-shortcuts" && message.source === "klar-newtab") {
          openShortcutDialog();
        }
      });

      function refreshNewTabShortcuts() {
        const frame = pageHost.querySelector("iframe");
        if (frame && frame.getAttribute("src") === NEWTAB_URL && frame.contentWindow) {
          frame.contentWindow.postMessage(
            { source: "klar-parent", type: "refresh-shortcuts" },
            window.location.origin
          );
        }
      }

      function refreshNewTabWallpaper() {
        const frame = pageHost.querySelector("iframe");
        if (frame && frame.getAttribute("src") === NEWTAB_URL && frame.contentWindow) {
          frame.contentWindow.postMessage(
            { source: "klar-parent", type: "refresh-wallpaper" },
            window.location.origin
          );
        }
      }

      // Shortcut editor uses DOM text nodes, never user-provided HTML.
      const shortcutDialog = $("#shortcutDialog");
      function openShortcutDialog() {
        renderShortcutEditorList();
        resetShortcutForm();
        if (typeof shortcutDialog.showModal === "function") shortcutDialog.showModal();
        else shortcutDialog.setAttribute("open", "");
      }
      function renderShortcutEditorList() {
        const list = $("#shortcutEditorList");
        list.replaceChildren();
        if (!shortcuts.length) {
          const empty = document.createElement("p");
          empty.className = "empty-note";
          empty.textContent = "No shortcuts yet. Add one below.";
          list.append(empty);
          return;
        }
        shortcuts.forEach((item, index) => {
          const row = document.createElement("div");
          row.className = "shortcut-edit-row";
          const text = document.createElement("div");
          text.className = "row-text";
          const name = document.createElement("strong");
          name.textContent = item.label;
          const url = document.createElement("span");
          url.textContent = item.url;
          text.append(name, url);
          const editButton = document.createElement("button");
          editButton.type = "button";
          editButton.textContent = "Edit";
          editButton.addEventListener("click", () => {
            $("#editingShortcutIndex").value = String(index);
            $("#shortcutLabel").value = item.label;
            $("#shortcutUrl").value = item.url;
            $("#shortcutLabel").focus();
          });
          const deleteButton = document.createElement("button");
          deleteButton.type = "button";
          deleteButton.textContent = "Delete";
          deleteButton.setAttribute("aria-label", "Delete shortcut " + item.label);
          deleteButton.addEventListener("click", () => {
            shortcuts.splice(index, 1);
            saveJSON(KEYS.shortcuts, shortcuts);
            renderShortcutEditorList();
            refreshNewTabShortcuts();
          });
          row.append(text, editButton, deleteButton);
          list.append(row);
        });
      }
      function resetShortcutForm() {
        $("#shortcutForm").reset();
        $("#editingShortcutIndex").value = "";
      }
      $("#shortcutForm").addEventListener("submit", event => {
        event.preventDefault();
        const label = $("#shortcutLabel").value.trim();
        const normalized = normalizeUrl($("#shortcutUrl").value);
        if (!label || !normalized || !/^https?:\/\//i.test(normalized)) {
          showToast("Enter a name and a valid web URL for the shortcut.");
          return;
        }
        const index = $("#editingShortcutIndex").value;
        const item = { label, url: normalized };
        if (index === "") shortcuts.push(item);
        else shortcuts[Number(index)] = item;
        saveJSON(KEYS.shortcuts, shortcuts);
        renderShortcutEditorList();
        resetShortcutForm();
        refreshNewTabShortcuts();
        showToast("Shortcut saved.");
      });
      $("#closeDialog").addEventListener("click", () => shortcutDialog.close());
      $("#cancelShortcutEdit").addEventListener("click", resetShortcutForm);
      shortcutDialog.addEventListener("click", event => {
        if (event.target === shortcutDialog) shortcutDialog.close();
      });

      // Settings page: wallpaper, bookmark management, and confirmed reset.
      function makeModalHeader(title, dialog) {
        const header = document.createElement("div");
        header.className = "dialog-head";
        const heading = document.createElement("h2");
        heading.id = title.toLowerCase() + "Title";
        heading.textContent = title;
        const close = document.createElement("button");
        close.className = "icon-button";
        close.type = "button";
        close.textContent = "×";
        close.setAttribute("aria-label", "Close " + title.toLowerCase());
        close.addEventListener("click", () => dialog.close());
        header.append(heading, close);
        return header;
      }

      function showModal(dialog) {
        if (typeof dialog.showModal === "function") {
          if (!dialog.open) dialog.showModal();
        } else {
          dialog.setAttribute("open", "");
        }
      }

      function openSettingsModal() {
        renderSettings();
        showModal(settingsDialog);
      }

      function openExtensionsModal() {
        renderExtensions();
        showModal(extensionsDialog);
      }

      function renderSettings() {
        settingsContent.replaceChildren(makeModalHeader("Settings", settingsDialog));
        const page = document.createElement("section");
        page.className = "internal-page modal-page";
        const panel = document.createElement("div");
        panel.className = "panel modal-panel";
        const intro = document.createElement("p");
        intro.className = "intro";
        intro.textContent = "Make Klar feel like yours.";
        panel.append(intro);

        const wallpaperSection = document.createElement("section");
        wallpaperSection.className = "setting-section";
        wallpaperSection.innerHTML = "<h2>Wallpaper</h2><p>Choose an image from your device or restore the default. Uploaded images are kept in this browser's IndexedDB storage, which is more suitable for larger files than localStorage.</p>";
        const controls = document.createElement("div");
        controls.className = "control-row";
        const label = document.createElement("label");
        label.className = "file-label";
        label.textContent = "Choose image";
        const file = document.createElement("input");
        file.type = "file";
        file.accept = "image/*";
        file.setAttribute("aria-label", "Choose wallpaper image");
        file.addEventListener("change", () => {
          const chosen = file.files && file.files[0];
          if (!chosen) return;
          if (!chosen.type.startsWith("image/")) {
            showToast("Choose an image file.");
            return;
          }
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === "string") saveWallpaper(reader.result);
          };
          reader.onerror = () => showToast("The selected image couldn't be read.");
          reader.readAsDataURL(chosen);
        });
        label.append(file);
        const restore = document.createElement("button");
        restore.type = "button";
        restore.className = "control-button";
        restore.textContent = "Restore default";
        restore.addEventListener("click", restoreWallpaper);
        controls.append(label, restore);
        wallpaperSection.append(controls);

        const bookmarkSection = document.createElement("section");
        bookmarkSection.className = "setting-section";
        const bookmarkHeading = document.createElement("h2");
        bookmarkHeading.textContent = "Bookmarks";
        const bookmarkDescription = document.createElement("p");
        bookmarkDescription.textContent = "Remove bookmarks you no longer need.";
        const manageList = document.createElement("div");
        manageList.className = "bookmark-manage-list";
        if (!bookmarks.length) {
          const empty = document.createElement("p");
          empty.className = "empty-note";
          empty.textContent = "You haven't saved any bookmarks yet.";
          manageList.append(empty);
        } else {
          bookmarks.forEach((item, index) => {
            const row = document.createElement("div");
            row.className = "manage-bookmark";
            const info = document.createElement("div");
            info.className = "bookmark-name";
            const name = document.createElement("strong");
            name.textContent = item.title || item.url;
            const url = document.createElement("small");
            url.textContent = item.url;
            info.append(name, url);
            const remove = document.createElement("button");
            remove.className = "remove-bookmark";
            remove.type = "button";
            remove.textContent = "Remove";
            remove.addEventListener("click", () => {
              bookmarks.splice(index, 1);
              saveJSON(KEYS.bookmarks, bookmarks);
              renderBookmarks();
              renderSettings();
              refreshNewTabWallpaper();
              showToast("Bookmark removed.");
            });
            row.append(info, remove);
            manageList.append(row);
          });
        }
        bookmarkSection.append(bookmarkHeading, bookmarkDescription, manageList);

        const resetSection = document.createElement("section");
        resetSection.className = "setting-section";
        const resetHeading = document.createElement("h2");
        resetHeading.textContent = "Reset Klar";
        const resetText = document.createElement("p");
        resetText.textContent = "Clear saved bookmarks, shortcuts, and custom wallpaper, and restore Klar's defaults.";
        const resetButton = document.createElement("button");
        resetButton.type = "button";
        resetButton.className = "control-button danger";
        resetButton.textContent = "Reset saved data";
        resetButton.addEventListener("click", async () => {
          if (!window.confirm("Reset Klar's saved bookmarks, shortcuts, and wallpaper? This cannot be undone.")) return;
          localStorage.removeItem(KEYS.bookmarks);
          localStorage.removeItem(KEYS.shortcuts);
          localStorage.removeItem(KEYS.lastQuote);
          bookmarks = [];
          shortcuts = structuredCloneSafe(DEFAULT_SHORTCUTS);
          const request = indexedDB.open("klar-local-assets", 1);
          request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction("assets", "readwrite");
            transaction.objectStore("assets").clear();
            transaction.oncomplete = () => {
              document.documentElement.style.setProperty("--wallpaper", `url("${DEFAULT_WALLPAPER}")`);
              renderBookmarks();
              renderSettings();
              refreshNewTabWallpaper();
              showToast("Klar's saved data was reset.");
            };
          };
          request.onerror = () => {
            renderBookmarks();
            renderSettings();
            showToast("Saved settings reset; wallpaper storage could not be cleared.");
          };
        });
        resetSection.append(resetHeading, resetText, resetButton);
        panel.append(wallpaperSection, bookmarkSection, resetSection);
        page.append(panel);
        settingsContent.append(page);
      }

      function renderExtensions() {
        extensionsContent.replaceChildren(makeModalHeader("Extensions", extensionsDialog));
        const message = document.createElement("div");
        message.className = "extensions-message";
        message.textContent = "You haven't installed any extensions yet.";
        extensionsContent.append(message);
      }

      settingsDialog.addEventListener("click", event => {
        if (event.target === settingsDialog) settingsDialog.close();
      });
      extensionsDialog.addEventListener("click", event => {
        if (event.target === extensionsDialog) extensionsDialog.close();
      });

      // Settings and Extensions are modal overlays; Chatrooms remains an iframe route.
      $("#extensionsButton").addEventListener("click", openExtensionsModal);
      $("#chatroomsButton").addEventListener("click", () => navigate("klar://chatrooms"));
      $("#settingsButton").addEventListener("click", openSettingsModal);

      renderTabs();
      renderBookmarks();
      addressBar.value = activeTab().url;
      renderPage();
    })();
  