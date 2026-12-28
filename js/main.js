/* ==========================================================================
   Neptune 官方网站 - 主交互脚本
   功能: 语言切换 / 移动端菜单 / 滚动效果 / 气象模式表格 / 返回顶部
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- 当前语言状态 ---------- */
  function readSavedLanguage() {
    try { return localStorage.getItem("neptune-lang"); } catch (_) { return null; }
  }
  const requestedLang = new URLSearchParams(window.location.search).get("lang");
  let currentLang = requestedLang || readSavedLanguage() || "zh-CN";
  if (!I18N[currentLang]) currentLang = "zh-CN";

  /* ============================================================
     一、语言切换 (i18n)
     ============================================================ */
  function applyLanguage(lang) {
    currentLang = lang;
    const dict = I18N[lang];
    if (!dict) return;

    /* 设置 <html lang> */
    document.documentElement.lang = dict._htmlLang || lang;

    /* 遍历所有带 data-i18n 的元素并替换文本 */
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      const text = dict[key];
      if (text !== undefined && text !== null) {
        el.textContent = text;
      }
    });

    /* 处理带 data-i18n-html 的元素（含 HTML） */
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-html");
      const text = dict[key];
      if (text !== undefined && text !== null) {
        el.innerHTML = text;
      }
    });

    /* 处理带 data-i18n-placeholder 的元素 */
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-placeholder");
      const text = dict[key];
      if (text !== undefined && text !== null) {
        el.setAttribute("placeholder", text);
      }
    });
    document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      const text = dict[el.getAttribute("data-i18n-title")];
      if (text) el.setAttribute("title", text);
    });

    /* 更新语言切换按钮显示 */
    updateLangToggle(lang);

    /* 重新渲染气象表格 */
    renderWeatherTable(activeWeatherTab);

    /* 持久化 */
    try { localStorage.setItem("neptune-lang", lang); } catch (_) { /* Private storage may be unavailable. */ }

    /* 更新 SEO meta description（动态切换语言时） */
    updateMetaLanguage(lang);
    document.querySelectorAll(".copy-status").forEach(function (el) { el.textContent = ""; });
    document.dispatchEvent(new CustomEvent("neptune:language", { detail: { lang: lang } }));
  }

  function updateLangToggle(lang) {
    const btnZh = document.getElementById("langZh");
    const btnEn = document.getElementById("langEn");
    if (btnZh && btnEn) {
      btnZh.setAttribute("aria-pressed", String(lang === "zh-CN"));
      btnEn.setAttribute("aria-pressed", String(lang === "en"));
      if (lang === "zh-CN") {
        btnZh.classList.add("lang-active");
        btnEn.classList.remove("lang-active");
      } else {
        btnEn.classList.add("lang-active");
        btnZh.classList.remove("lang-active");
      }
    }
  }

  function updateMetaLanguage(lang) {
    if (document.body.dataset.page === "docs") {
      const dict = I18N[lang];
      document.title = dict["docs.meta.title"];
      document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]').forEach(function (el) {
        el.setAttribute("content", dict["docs.meta.description"]);
      });
      document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]').forEach(function (el) {
        el.setAttribute("content", dict["docs.meta.title"]);
      });
      return;
    }
    /* 根据语言更新 meta description / title 以辅助 SEO */
    const descZh = "Neptune 1.4.7 是一款基于 GIS 的海洋环境数据处理与模拟工具，提供完整网格与岸线工作流、NetCDF/FVCOM、19 种气象模式和 DeepSeek AI 助手。";
    const descEn = "Neptune 1.4.7 is a GIS-based marine data processing and simulation tool with mesh and coastline workflows, NetCDF/FVCOM, 19 weather models, and a DeepSeek AI assistant.";
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute("content", lang === "zh-CN" ? descZh : descEn);
    }
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute("content", lang === "zh-CN" ? descZh : descEn);
    }
  }

  /* ============================================================
     二、移动端菜单
     ============================================================ */
  function initMobileMenu() {
    const menuBtn = document.getElementById("menuBtn");
    const navMenu = document.getElementById("navMenu");
    if (!menuBtn || !navMenu) return;

    menuBtn.addEventListener("click", function () {
      menuBtn.classList.toggle("active");
      navMenu.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(navMenu.classList.contains("open")));
    });

    /* 点击菜单项后关闭 */
    navMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menuBtn.classList.remove("active");
        navMenu.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navMenu.classList.contains("open")) {
        navMenu.classList.remove("open");
        menuBtn.classList.remove("active");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.focus();
      }
    });
  }

  /* ============================================================
     三、头部滚动效果
     ============================================================ */
  function initHeaderScroll() {
    const header = document.getElementById("header");
    if (!header) return;

    const heroEl = document.getElementById("hero");
    const heroHeight = heroEl ? heroEl.offsetHeight : 600;

    function onScroll() {
      const y = window.scrollY;

      /* 滚动超过阈值添加阴影 */
      if (y > 20) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }

      /* 在 Hero 区内使用深色头部，离开后保持深色背景的区段也用深色 */
      const darkSections = document.querySelectorAll(".section-dark, .download, .hero");
      let inDark = false;
      darkSections.forEach(function (sec) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= 80 && rect.bottom >= 80) {
          inDark = true;
        }
      });

      if (inDark) {
        header.classList.add("header-dark");
      } else {
        header.classList.remove("header-dark");
      }

      /* 返回顶部按钮 */
      const backTop = document.getElementById("backTop");
      if (backTop) {
        if (y > 500) {
          backTop.classList.add("show");
        } else {
          backTop.classList.remove("show");
        }
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ============================================================
     四、滚动揭示动画 (Intersection Observer)
     ============================================================ */
  function initScrollReveal() {
    const reveals = document.querySelectorAll(".reveal");
    if (!reveals.length) return;

    if (!("IntersectionObserver" in window)) {
      reveals.forEach(function (el) { el.classList.add("visible"); });
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });

    reveals.forEach(function (el) { observer.observe(el); });
  }

  /* ============================================================
     五、气象模式表格
     ============================================================ */
  let activeWeatherTab = "noaa_regional";

  function initWeatherTabs() {
    const tabs = document.querySelectorAll(".weather-tab");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) { t.classList.remove("active"); });
        tab.classList.add("active");
        activeWeatherTab = tab.getAttribute("data-tab");
        renderWeatherTable(activeWeatherTab);
      });
    });
  }

  function renderWeatherTable(tabKey) {
    const tbody = document.getElementById("weatherTbody");
    if (!tbody) return;

    const models = WEATHER_MODELS[tabKey] || [];
    const isZh = currentLang === "zh-CN";
    const thModel = isZh ? "模式" : "Model";
    const thName = isZh ? "名称" : "Name";
    const thRes = isZh ? "分辨率" : "Resolution";
    const thRange = isZh ? "预报时效" : "Forecast Range";

    /* 更新表头 */
    const thead = document.querySelector(".weather-table thead tr");
    if (thead) {
      thead.innerHTML =
        "<th>" + thModel + "</th>" +
        "<th>" + thName + "</th>" +
        "<th>" + thRes + "</th>" +
        "<th>" + thRange + "</th>";
    }

    /* 渲染行 */
    tbody.innerHTML = models.map(function (m) {
      const name = isZh ? m.name_zh : m.name_en;
      const range = isZh ? m.range_zh : m.range_en;
      return (
        "<tr>" +
        "<td><span class='model-code'>" + m.code + "</span></td>" +
        "<td>" + name + "</td>" +
        "<td><span class='badge-res'>" + m.res + "</span></td>" +
        "<td>" + range + "</td>" +
        "</tr>"
      );
    }).join("");
  }

  /* ============================================================
     六、返回顶部
     ============================================================ */
  function initBackTop() {
    const backTop = document.getElementById("backTop");
    if (!backTop) return;
    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ============================================================
     七、平滑锚点滚动
     ============================================================ */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener("click", function (e) {
        const href = this.getAttribute("href");
        if (href === "#" || href.length < 2) return;
        const target = document.getElementById(decodeURIComponent(href.slice(1)));
        if (target) {
          e.preventDefault();
          history.pushState(null, "", href);
          target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
          if (target.hasAttribute("tabindex")) target.focus({ preventScroll: true });
        }
      });
    });
  }

  /* ============================================================
     八、语言按钮事件绑定
     ============================================================ */
  function initLangButtons() {
    const btnZh = document.getElementById("langZh");
    const btnEn = document.getElementById("langEn");
    if (btnZh) btnZh.addEventListener("click", function () { applyLanguage("zh-CN"); });
    if (btnEn) btnEn.addEventListener("click", function () { applyLanguage("en"); });
  }

  function initHeroSlides() {
    const controls = document.querySelector(".hero-controls");
    if (!controls) return;
    const bg = document.querySelector(".hero-bg");
    const built = new Map((window.heroImages || []).map(item => [item.name, item.id]));
    let slides = [], names = [], generation = 0;
    const [prev, next, toggle] = controls.querySelectorAll("button");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let paused = motion.matches;
    let current = 0, target = 0, timer;
    function load(index) {
      const img = slides[index];
      if (!img.src) {
        const file = names[index];
        const id = built.get(file);
        const original = file === null ? "assets/hero.jpg" : "assets/hero/" + encodeURIComponent(file);
        if (id) {
          const base = "assets/hero-web/" + id;
          img.srcset = base + "-960.webp 960w, " + base + "-1920.webp 1920w";
          img.sizes = "100vw";
          img.onerror = () => {
            img.onerror = null;
            img.removeAttribute("srcset");
            img.src = original;
          };
          img.src = base + "-1920.webp";
        } else img.src = original;
      }
      return img;
    }
    function labels() {
      const en = document.documentElement.lang === "en";
      prev.ariaLabel = en ? "Previous image" : "上一张背景图";
      next.ariaLabel = en ? "Next image" : "下一张背景图";
      toggle.ariaLabel = paused ? (en ? "Play slideshow" : "播放轮播") : (en ? "Pause slideshow" : "暂停轮播");
      toggle.textContent = (paused ? "▶ " : "Ⅱ ") + String(current + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
    }
    function schedule() {
      clearTimeout(timer);
      if (paused || document.hidden || slides.length < 2) return;
      timer = setTimeout(() => move(1), 6000);
    }
    async function move(step) {
      clearTimeout(timer);
      const version = generation;
      const index = target = (target + step + slides.length) % slides.length;
      try {
        await load(index).decode();
        if (index !== target || version !== generation) return;
        slides[current].classList.remove("is-current");
        slides[index].classList.add("is-current");
        current = index;
        labels();
        load((index + 1) % slides.length);
      } catch {
        // Keep the last loaded image visible if a request fails.
      }
      if (version === generation && index === target) schedule();
    }
    prev.onclick = () => move(-1);
    next.onclick = () => move(1);
    toggle.onclick = () => { paused = !paused; labels(); schedule(); };
    motion.onchange = () => { paused = motion.matches; labels(); schedule(); };
    document.addEventListener("visibilitychange", schedule);
    document.addEventListener("neptune:language", labels);
    function render(files) {
      const rank = n => n === "首页.png" ? 0 : n === "hero.jpg" ? 3 : n.startsWith("ScreenShot_") ? 2 : 1;
      files.sort((a,b) => rank(a)-rank(b) || a.localeCompare(b,"zh-CN",{numeric:true}));
      if (!files.length) files.push(null);
      if (JSON.stringify(files) === JSON.stringify(names)) return;
      const version = ++generation;
      clearTimeout(timer);
      current = target = Math.max(0, files.indexOf(names[current]));
      names = files;
      slides = files.map(() => {
        const img = new Image();
        img.alt = "";
        return img;
      });
      bg.replaceChildren(...slides);
      controls.hidden = slides.length < 2;
      labels();
      slides[current].fetchPriority = "high";
      slides[current].classList.add("is-current");
      load(current).decode().then(() => {
        if (generation !== version) return;
        if (!paused && slides.length > 1) load((current+1)%slides.length);
        schedule();
      }, () => { if (generation === version && slides.length > 1) move(1); });
    }
    render([...built.keys()]);
    // Local static servers can expose a listing. Production uses the bundled list.
    if (["localhost","127.0.0.1","[::1]"].includes(location.hostname)) {
      async function refresh() {
        try {
          if (document.hidden) return;
          const url = new URL("assets/hero/", document.baseURI);
          const res = await fetch(url, {cache:"no-store"});
          if (!res.ok) return;
          const doc = new DOMParser().parseFromString(await res.text(), "text/html");
          if (!doc.querySelector("ul,pre,table") || doc.querySelector(".hero-bg")) return;
          const files = new Set();
          for (const a of doc.querySelectorAll("a[href]")) {
            const link = new URL(a.getAttribute("href"),url);
            if (link.origin !== url.origin || !link.pathname.startsWith(url.pathname)) continue;
            const name = decodeURIComponent(link.pathname.slice(url.pathname.length));
            if (/^[^/\\]+\.(png|jpe?g|webp|avif)$/i.test(name)) files.add(name);
          }
          render([...files]);
        } catch { /* Keep the bundled list when directory browsing is disabled. */ }
        finally { setTimeout(refresh, 4000); }
      }
      refresh();
    }
  }

  function initCopyCode() {
    document.querySelectorAll("[data-copy-code]").forEach(function (button) {
      const status = button.parentElement.querySelector(".copy-status");
      button.addEventListener("click", async function () {
        try {
          await navigator.clipboard.writeText(button.dataset.copyCode);
          if (status) status.textContent = I18N[currentLang]["download.copied"];
        } catch (_) {
          if (status) status.textContent = I18N[currentLang]["download.copyFailed"];
        }
      });
    });
  }

  /* ============================================================
     初始化
     ============================================================ */
  document.addEventListener("DOMContentLoaded", function () {
    initMobileMenu();
    initHeaderScroll();
    initScrollReveal();
    initWeatherTabs();
    initBackTop();
    initSmoothScroll();
    initLangButtons();
    initCopyCode();
    initHeroSlides();

    /* 首次应用语言 */
    applyLanguage(currentLang);
  });
})();
