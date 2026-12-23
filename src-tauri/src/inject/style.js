(function () {
  if (window.top && window.top !== window) return;

  window.addEventListener("DOMContentLoaded", (_event) => {
    // Applies to every app.
    const globalContentCSS = `
    html::-webkit-scrollbar {
      display: none !important;
    }
  `;

    // Window drag strip shared by every immersive header.
    const dragBarCSS = `
    #pake-top-dom:active {
      cursor: grabbing;
      cursor: -webkit-grabbing;
    }

    #pake-top-dom {
      position: fixed;
      background: transparent;
      top: 0;
      width: 100%;
      height: 20px;
      cursor: grab;
      -webkit-app-region: drag;
      user-select: none;
      -webkit-user-select: none;
      z-index: 99999;
    }
  `;

    // Site tweaks only load on their own hosts (and subdomains), so a site
    // packaged by a user never inherits rules written for another app.
    // `content` applies on every platform; `immersive` only under the macOS
    // hidden title bar, where the traffic lights overlap the page.
    const siteStyles = [
      {
        hosts: ["open.spotify.com"],
        content: `
        /* 1. Полностью убираем правую панель ("Сейчас играет", "Об исполнителе", очередь, лента друзей) */
        aside,
        [data-testid="right-sidebar"],
        [class*="RightSidebar"],
        .Root__right-sidebar,
        button[data-testid="control-button-npv"],
        button[aria-label*="Лента друзей"],
        button[aria-label*="Friend Activity"] {
          display: none !important;
          width: 0 !important;
        }

        /* Перестраиваем основную сетку окна на две колонки (без пустого места справа) */
        .Root__top-container {
          grid-template-areas:
            "global-nav global-nav"
            "left-sidebar main-view"
            "now-playing-bar now-playing-bar" !important;
          grid-template-columns: auto 1fr !important;
        }

        /* 2. Убираем кнопки "Установить приложение", "Премиум", "Что нового" и "Обзор" */
        a[href="/download"],
        [data-testid="upgrade-button"],
        button[aria-label="Что нового"],
        button[aria-label="What's New"],
        button[data-testid="browse-button"] {
          display: none !important;
        }

        /* 3. Убираем подкасты и аудиокниги в Медиатеке и на Главной */
        button[aria-label="Подкасты"],
        button[aria-label="Podcasts"],
        button[aria-label="Аудиокниги"],
        button[aria-label="Audiobooks"],
        [role="checkbox"]:has(span:only-child),
        div[role="list"] > div:has(a[href*="/genre/podcasts"]),
        section[aria-label*="подкаст" i],
        section[aria-label*="Podcast" i],
        section[aria-label*="аудиокниг" i],
        section[aria-label*="Audiobook" i] {
          display: none !important;
        }

        /* 4. Убираем лишние кнопки в нижнем плеере (текст песни, очередь, устройства, полноэкранный режим, мини-плеер) */
        button[data-testid="lyrics-button"],
        button[data-testid="control-button-queue"],
        button[aria-label="Подключиться к устройству"],
        button[aria-label="Connect to a device"],
        button[data-testid="fullscreen-mode-button"],
        button[data-testid="pip-toggle-button"] {
          display: none !important;
        }
      `,
      },
      {
        hosts: ["chatgpt.com", "https://openai.com"],
        immersive: `
        #app-shell-sidebar > div {
          padding-top: 24px;
        }
      `,
      },
      {
        hosts: ["grok.com"],
        immersive: `
        #grok-app-root [data-sidebar="sidebar"] {
          padding-top: 24px;
        }
      `,
      },
      {
        hosts: ["https://google.com"],
        immersive: `
        .side-nav-menu-button {
          margin-left: 76px !important;
        }
      `,
      },
      {
        hosts: ["notion.so", "notion.com"],
        immersive: `
        #notion-app .notion-sidebar,#notion-app .notion-topbar{
          padding-top: 20px;
          box-sizing: content-box;
        }
      `,
      },
      {
        hosts: ["excalidraw.com"],
        content: `
        html:not(.dark) body,
        .excalidraw.excalidraw-container {
          background-color: var(--default-bg-color, #fff);
        }
      `,
        immersive: `
        #root > .excalidraw-app> .excalidraw-container .App-menu.App-menu_top{
          margin-top: 15px;
        }
      `,
      },
      {
        hosts: ["youtube.com"],
        immersive: `
        #layout > ytmusic-nav-bar{
          padding-top: 20px;
        }

        ytd-masthead>#container.style-scope.ytd-masthead {
          padding-top: 12px;
        }

        #background.ytd-masthead {
          height: 68px;
        }
      `,
      },
      {
        hosts: ["xiaohongshu.com"],
        immersive: `
        #app > div.layout > div.header-container.showSearchBoxOrHeaderFixed > header > a {
          padding-top:10px;
        }

        #header-area .logoIcon .user-info{
          padding-top: 20px;
        }

        #global > div.header-container > .mask-paper {
          padding-top: 20px;
        }
      `,
      },
    ];

    const hostname = window.location.hostname;
    const matchedSites = siteStyles.filter(({ hosts }) =>
      hosts.some((host) => hostname === host || hostname.endsWith(`.${host}`)),
    );
    // An app whose extension restyles the site (`site_styles: false`, set by
    // the runtime builder) keeps only the window rules: the content tweaks
    // would fight the extension's own layout.
    const siteStylesOn = window["pakeConfig"]?.site_styles !== false;
    const siteCSS = (key) =>
      matchedSites.map((site) => site[key] || "").join("\n");

    const injectStyle = (css, id) => {
      if (typeof window.__PAKE_INJECT_STYLE__ === "function") {
        window.__PAKE_INJECT_STYLE__(css, id);
      } else {
        const styleElement = document.createElement("style");
        styleElement.id = id;
        styleElement.textContent = css;
        document.head.appendChild(styleElement);
      }
    };

    injectStyle(
      globalContentCSS + (siteStylesOn ? siteCSS("content") : ""),
      "pake-content-style",
    );

    // Top spacing adapts to head-hiding scenarios
    const isMac = /Mac/i.test(navigator.userAgent);
    if (hasImmersiveHeader(window["pakeConfig"])) {
      const topPaddingCSS = isMac
        ? siteCSS("immersive") + dragBarCSS
        : dragBarCSS;
      injectStyle(topPaddingCSS, "pake-top-padding-style");
    }
  });
})();
