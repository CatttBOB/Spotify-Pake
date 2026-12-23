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

    const siteStyles = [
      {
        hosts: ["open.spotify.com"],
        content: `
        /* 1. Обнуляем ширину правой панели в сетке Spotify (убирает черную полосу справа) */
        :root, .Root__top-container {
          --right-sidebar-width: 0px !important;
          --panel-gap: 0px !important;
        }

        /* Скрываем только правую панель (не трогая нижний плеер) */
        #Desktop_PanelContainer_Id,
        [data-testid="right-sidebar"],
        .Root__right-sidebar,
        button[data-testid="control-button-npv"],
        button[aria-label*="Лента друзей"],
        button[aria-label*="Friend Activity"] {
          display: none !important;
          width: 0 !important;
          min-width: 0 !important;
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
        div[role="list"] > div:has(a[href*="/genre/podcasts"]),
        section[aria-label*="подкаст" i],
        section[aria-label*="Podcast" i],
        section[aria-label*="аудиокниг" i],
        section[aria-label*="Audiobook" i] {
          display: none !important;
        }

        /* 4. Убираем лишние кнопки в нижнем плеере (оставляем сам плеер, перемотку и громкость) */
        footer button[data-testid="lyrics-button"],
        footer button[data-testid="control-button-queue"],
        footer button[aria-label="Подключиться к устройству"],
        footer button[aria-label="Connect to a device"],
        footer button[data-testid="fullscreen-mode-button"],
        footer button[data-testid="pip-toggle-button"] {
          display: none !important;
        }
      `,
      },
      {
        hosts: ["https://whatsapp.com"],
        content: `
        /* 1. Растягиваем интерфейс на всю ширину окна (убираем серые поля по бокам) */
        #app > div > div {
          max-width: 100% !important;
          width: 100% !important;
          height: 100% !important;
          top: 0 !important;
          margin: 0 !important;
          box-shadow: none !important;
        }

        /* 2. Скрываем баннеры с предложением скачать WhatsApp для Windows */
        [data-testid="intro-md-beta-logo-dark"],
        [data-testid="intro-md-beta-logo-light"],
        a[href*="https://whatsapp.com"],
        div:has(> a[href*="https://whatsapp.com"]) {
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

    const isMac = /Mac/i.test(navigator.userAgent);
    if (hasImmersiveHeader(window["pakeConfig"])) {
      const topPaddingCSS = isMac
        ? siteCSS("immersive") + dragBarCSS
        : dragBarCSS;
      injectStyle(topPaddingCSS, "pake-top-padding-style");
    }
  });
})();
