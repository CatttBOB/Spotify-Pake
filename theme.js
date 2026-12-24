function waitForElement(els, func, timeout = 100) {
    const queries = els.map(el => document.querySelector(el));
    if (queries.every(a => a)) {
        func(queries);
    } else if (timeout > 0) {
        setTimeout(waitForElement, 300, els, func, --timeout);
    }
}

// 1. Включаем современный режим интерфейса (YLX), который использует веб-версия Spotify
document.documentElement.classList.add("ylx");

// 2. Фоновая тень (Back shadow)
waitForElement([".Root__top-container"], ([topContainer]) => {
    if (!document.getElementById("dribbblish-back-shadow")) {
        const shadow = document.createElement("div");
        shadow.id = "dribbblish-back-shadow";
        topContainer.prepend(shadow);
    }
});

// 3. Эффект плавного затухания (fade) при прокрутке списка плейлистов
waitForElement([".main-navBar-mainNav .os-viewport.os-viewport-native-scrollbars-invisible, .Root__nav-bar [data-overlayscrollbars-viewport]"], ([scrollNode]) => {
    scrollNode.setAttribute("fade", "bottom");
    scrollNode.addEventListener("scroll", () => {
        if (scrollNode.scrollTop === 0) {
            scrollNode.setAttribute("fade", "bottom");
        } else if (Math.abs(scrollNode.scrollHeight - scrollNode.clientHeight - scrollNode.scrollTop) <= 1) {
            scrollNode.setAttribute("fade", "top");
        } else {
            scrollNode.setAttribute("fade", "full");
        }
    });
});

// 4. Синхронизация отступа верхней панели с шириной левого сайдбара
waitForElement([".Root__nav-bar, #Desktop_LeftSidebar_Id"], ([resizer]) => {
    function updateVariable() {
        const computedStyle = getComputedStyle(resizer);
        const value = Number(computedStyle.getPropertyValue("--left-sidebar-width").trim()) || resizer.clientWidth;
        const globalNav = document.querySelector(".Root__globalNav");
        if (globalNav) {
            globalNav.style.setProperty("--left-sidebar-width", value);
        }
    }
    const observer = new ResizeObserver(updateVariable);
    observer.observe(resizer);
    updateVariable();
});

// 5. Динамический тултип времени поверх полосы перемотки (без Spicetify.Player)
waitForElement([
    ".playback-bar",
    '[data-testid="playback-position"]',
    '[data-testid="playback-duration"]',
    '[data-testid="progress-bar"]'
], ([progBar, posEl, durEl, barEl]) => {
    const tooltip = document.createElement("div");
    tooltip.className = "prog-tooltip";
    progBar.append(tooltip);

    function updateProgTime() {
        const maxWidth = progBar.offsetWidth;
        // Читаем текущий процент прогресса из CSS-переменной прогресс-бара веб-плеера
        const progressStr = getComputedStyle(barEl).getPropertyValue("--progress-bar-transform").trim();
        const progressPercent = progressStr ? parseFloat(progressStr) / 100 : 0;

        const curWidth = progressPercent * maxWidth;
        const ttWidth = tooltip.offsetWidth / 2;

        if (curWidth < ttWidth + 12) {
            tooltip.style.left = "12px";
        } else if (curWidth > maxWidth - ttWidth - 12) {
            tooltip.style.left = Math.max(12, maxWidth - ttWidth * 2 - 12) + "px";
        } else {
            tooltip.style.left = (curWidth - ttWidth) + "px";
        }

        // Берем время напрямую из текстовых блоков плеера
        tooltip.innerText = `${posEl.innerText} / ${durEl.innerText}`;
    }

    // Отслеживаем изменение времени каждую секунду через MutationObserver
    const timeObserver = new MutationObserver(updateProgTime);
    timeObserver.observe(posEl, { characterData: true, childList: true, subtree: true });
    timeObserver.observe(durEl, { characterData: true, childList: true, subtree: true });
    window.addEventListener("resize", updateProgTime);

    updateProgTime();
});
