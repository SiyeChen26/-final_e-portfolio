/* ============================================================
   Personal site — interactions
   ============================================================ */

(async () => {
  "use strict";

  // Mark JS as booted so .reveal animations can run. If this script never
  // runs (e.g. a failed script load), content stays visible instead of blank.
  document.documentElement.classList.add("js-animate");

  /* ---------- Theme ---------- */
  const themeToggle = document.getElementById("theme-toggle");
  const root = document.documentElement;

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    themeToggle.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
  };

  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    localStorage.setItem("theme", next);
    applyTheme(next);
  });

  // Initialise from storage / system preference
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme) {
    applyTheme(savedTheme);
  } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
    applyTheme("dark");
  }

  /* ---------- Navigation: scroll state ---------- */
  const nav = document.querySelector(".nav");
  const toTop = document.getElementById("to-top");

  const onScroll = () => {
    const scrolled = window.scrollY > 12;
    nav.classList.toggle("is-scrolled", scrolled);
    toTop.classList.toggle("is-visible", window.scrollY > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById("nav-burger");
  const menu = document.getElementById("nav-menu");

  const closeMenu = () => {
    menu.classList.remove("is-open");
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  };

  burger.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("is-open");
    burger.classList.toggle("is-open", isOpen);
    burger.setAttribute("aria-expanded", String(isOpen));
  });

  // Close after clicking a link
  menu.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", closeMenu)
  );

  // Close when resizing up to desktop
  window.matchMedia("(min-width: 901px)").addEventListener("change", (e) => {
    if (e.matches) closeMenu();
  });

  /* ---------- Active nav link on scroll ---------- */
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav__link");

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle(
        "is-active",
        link.getAttribute("href") === `#${id}`
      );
    });
  };

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveLink(entry.target.id);
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => sectionObserver.observe(s));

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ---------- Contact form (saves submissions to Supabase) ---------- */
  const form = document.getElementById("contact-form");
  const note = document.getElementById("form-note");
  const CONTACT_SUPA_URL = "https://abcfebfpeagehifbsdls.supabase.co";
  const CONTACT_SUPA_KEY = "sb_publishable_EmO8VB2goG9DIMuh39acNQ_g6MUQ0h3";
  const contactSb =
    typeof window !== "undefined" && window.supabase && typeof window.supabase.createClient === "function"
      ? window.supabase.createClient(CONTACT_SUPA_URL, CONTACT_SUPA_KEY)
      : null;

  if (form) form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    if (!name || !email || !message) {
      note.textContent = "Please fill in every field before sending.";
      note.className = "form__note is-error";
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      note.textContent = "Please enter a valid email address.";
      note.className = "form__note is-error";
      return;
    }

    if (!contactSb) {
      note.textContent = "The contact service is unavailable right now — please email hello@siyechen.dev instead.";
      note.className = "form__note is-error";
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    note.textContent = "Sending…";
    note.className = "form__note";

    try {
      const { error } = await contactSb.from("contacts").insert({ name, email, message });
      if (error) throw error;

      note.textContent = "Thanks, your message has been sent!";
      note.className = "form__note is-success";
      form.reset();
    } catch (err) {
      note.textContent = "Something went wrong — please try again or email hello@siyechen.dev.";
      note.className = "form__note is-error";
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Projects: Weather app (UAPI) ---------- */
  const weatherForm = document.getElementById("weather-form");
  if (weatherForm) {
    const weatherInput = document.getElementById("weather-input");
    const weatherMsg = document.getElementById("weather-msg");
    const weatherResult = document.getElementById("weather-result");
    const weatherIcon = document.getElementById("weather-icon");
    const weatherCity = document.getElementById("weather-city");
    const weatherTemp = document.getElementById("weather-temp");
    const weatherCond = document.getElementById("weather-cond");
    const weatherForecast = document.getElementById("weather-forecast");
    const unitToggle = document.getElementById("unit-toggle");
    const WEATHER_ENDPOINT = "https://uapis.cn/api/v1/misc/weather";

    // Inline icons keyed by UAPI weather-icon families
    const WX_ICON = {
      sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
      cloudSun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="3.2"/><path d="M8 2.6v1.4M2.6 8h1.4M3.9 3.9l1 1M12.1 3.9l-1 1M8 13.4V12"/><path d="M17 20h-7a3.5 3.5 0 0 1 0-7 4.5 4.5 0 0 1 8.6 1.5A3 3 0 0 1 17 20z"/></svg>',
      cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>',
      rain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 13h-1.1A6 6 0 1 0 8 20h8a4 4 0 0 0 0-7z"/><path d="M8 22l-1-1.8M12 22l-1-1.8M16 22l-1-1.8"/></svg>',
      snow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 13h-1.1A6 6 0 1 0 8 20h8a4 4 0 0 0 0-7z"/><path d="M8 22h.01M12 22h.01M16 22h.01"/></svg>',
      fog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 11h-1.1A4.5 4.5 0 1 0 8 16h7a2.5 2.5 0 0 0 0-5z"/><path d="M3 19h18M6 22h12"/></svg>',
    };

    const weatherIconSvg = (code) => {
      const n = parseInt(code, 10);
      if (!Number.isFinite(n)) return WX_ICON.cloud;
      if (n >= 300 && n < 400) return WX_ICON.rain;   // rain, thunder, freezing rain
      if (n >= 400 && n < 500) return WX_ICON.snow;   // snow
      if (n >= 500 && n < 600) return WX_ICON.fog;    // fog and haze
      if (n === 100 || n === 150) return WX_ICON.sun; // clear (day / night)
      if ((n >= 101 && n <= 103) || (n >= 151 && n <= 153)) return WX_ICON.cloudSun;
      return WX_ICON.cloud; // overcast (104/154), hot/cold/unknown (900+)
    };

    // Forecast entries carry a text description (e.g. "晴间多云") instead of an icon code.
    const forecastIconSvg = (text) => {
      const t = String(text || "");
      if (t.includes("雪")) return WX_ICON.snow;
      if (t.includes("雨")) return WX_ICON.rain;
      if (t.includes("雾") || t.includes("霾") || t.includes("沙") || t.includes("尘")) return WX_ICON.fog;
      if (t.includes("多云") || t.includes("少云")) return WX_ICON.cloudSun;
      if (t.includes("阴")) return WX_ICON.cloud;
      if (t.includes("晴")) return WX_ICON.sun;
      return WX_ICON.cloud;
    };

    // The API returns Celsius; "F" is derived. Last response is kept so the
    // unit toggle can re-render without re-fetching.
    let weatherUnit = "C";
    let weatherData = null;

    const formatTemp = (celsius, withUnit) => {
      const n = Number(celsius);
      if (!Number.isFinite(n)) return "–";
      const v = weatherUnit === "F" ? Math.round(n * 9 / 5 + 32) : Math.round(n);
      return withUnit ? `${v}°${weatherUnit}` : `${v}°`;
    };

    const renderWeather = () => {
      if (!weatherData) return;
      const d = weatherData;

      weatherCity.textContent = d.city || "";
      weatherTemp.textContent = formatTemp(d.temperature, true);
      weatherCond.textContent = d.weather || "";
      weatherIcon.innerHTML = weatherIconSvg(d.weather_icon);

      const days = Array.isArray(d.forecast) ? d.forecast.slice(0, 3) : [];
      weatherForecast.textContent = "";
      if (!days.length) {
        weatherForecast.hidden = true;
        return;
      }
      days.forEach((day) => {
        const el = document.createElement("div");
        el.className = "forecast-day";

        const label = document.createElement("p");
        label.className = "forecast-day__label";
        label.textContent = day.week || day.date || "";

        const icon = document.createElement("span");
        icon.className = "forecast-day__icon";
        icon.setAttribute("aria-hidden", "true");
        icon.innerHTML = forecastIconSvg(day.weather_day);

        const cond = document.createElement("p");
        cond.className = "forecast-day__cond";
        cond.textContent = day.weather_day || "";

        const temp = document.createElement("p");
        temp.className = "forecast-day__temp";
        temp.textContent = `${formatTemp(day.temp_min)} / ${formatTemp(day.temp_max)}`;

        el.append(label, icon, cond, temp);
        weatherForecast.appendChild(el);
      });
      weatherForecast.hidden = false;
    };

    const setWeatherMsg = (text, isError) => {
      weatherMsg.textContent = text;
      weatherMsg.classList.toggle("is-error", isError === true);
    };

    weatherForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const city = weatherInput.value.trim();

      // Empty search: tell the user, and never call the API.
      if (!city) {
        weatherData = null;
        weatherResult.hidden = true;
        weatherForecast.hidden = true;
        setWeatherMsg("Enter a city first.", true);
        return;
      }

      weatherData = null;
      weatherResult.hidden = true;
      weatherForecast.hidden = true;
      weatherIcon.innerHTML = "";
      setWeatherMsg("Loading…", false);

      try {
        const res = await fetch(
          `${WEATHER_ENDPOINT}?city=${encodeURIComponent(city)}&forecast=true`
        );
        const data = await res.json().catch(() => null);

        if (!res.ok || !data || data.error || data.temperature == null) {
          setWeatherMsg("Couldn't find that city — check the spelling.", true);
          return;
        }

        weatherData = data;
        renderWeather();
        weatherResult.hidden = false;
        setWeatherMsg("", false);
      } catch (err) {
        setWeatherMsg("Something went wrong — please try again.", true);
      }
    });

    // °C / °F toggle — re-renders the already-fetched data, no refetch.
    unitToggle.addEventListener("click", (e) => {
      const btn = e.target.closest(".unit-opt");
      if (!btn) return;
      weatherUnit = btn.getAttribute("data-unit") === "F" ? "F" : "C";
      unitToggle.querySelectorAll(".unit-opt").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      renderWeather();
    });
  }

  /* ---------- Projects: World clock (UAPI) ---------- */
  const worldForm = document.getElementById("world-form");
  if (worldForm) {
    const worldInput = document.getElementById("world-input");
    const worldMsg = document.getElementById("world-msg");
    const worldResult = document.getElementById("world-result");
    const worldPlace = document.getElementById("world-place");
    const worldClock = document.getElementById("world-clock");
    const worldMeta = document.getElementById("world-meta");
    const TIME_ENDPOINT = "https://uapis.cn/api/v1/misc/worldtime";

    // The endpoint only accepts English names / IANA zones, so map common CJK
    // and multi-word names to a resolvable identifier.
    const TIME_ALIASES = {
      "北京": "Asia/Shanghai", "上海": "Asia/Shanghai", "广州": "Asia/Shanghai",
      "深圳": "Asia/Shanghai", "苏州": "Asia/Shanghai", "杭州": "Asia/Shanghai",
      "南京": "Asia/Shanghai", "成都": "Asia/Shanghai", "重庆": "Asia/Shanghai",
      "武汉": "Asia/Shanghai", "西安": "Asia/Shanghai", "天津": "Asia/Shanghai",
      "郑州": "Asia/Shanghai", "长沙": "Asia/Shanghai", "青岛": "Asia/Shanghai",
      "厦门": "Asia/Shanghai", "昆明": "Asia/Shanghai",
      "香港": "Asia/Hong_Kong", "澳门": "Asia/Macau",
      "台北": "Asia/Taipei", "台湾": "Asia/Taipei",
      "东京": "Asia/Tokyo", "大阪": "Asia/Tokyo",
      "首尔": "Asia/Seoul", "新加坡": "Asia/Singapore", "曼谷": "Asia/Bangkok",
      "吉隆坡": "Asia/Kuala_Lumpur", "雅加达": "Asia/Jakarta",
      "迪拜": "Asia/Dubai", "新德里": "Asia/Kolkata",
      "伦敦": "Europe/London", "巴黎": "Europe/Paris", "柏林": "Europe/Berlin",
      "罗马": "Europe/Rome", "马德里": "Europe/Madrid", "莫斯科": "Europe/Moscow",
      "纽约": "America/New_York", "洛杉矶": "America/Los_Angeles",
      "旧金山": "America/Los_Angeles", "芝加哥": "America/Chicago",
      "西雅图": "America/Los_Angeles", "多伦多": "America/Toronto",
      "温哥华": "America/Vancouver",
      "悉尼": "Australia/Sydney", "墨尔本": "Australia/Melbourne",
      "奥克兰": "Pacific/Auckland", "开罗": "Africa/Cairo",
      "new york": "America/New_York", "los angeles": "America/Los_Angeles",
      "san francisco": "America/Los_Angeles", "washington dc": "America/New_York",
      "hong kong": "Asia/Hong_Kong", "mexico city": "America/Mexico_City",
      "sao paulo": "America/Sao_Paulo", "buenos aires": "America/Argentina/Buenos_Aires",
      "cape town": "Africa/Johannesburg", "tel aviv": "Asia/Jerusalem",
      "kuala lumpur": "Asia/Kuala_Lumpur", "new delhi": "Asia/Kolkata",
      "st petersburg": "Europe/Moscow",
    };

    const formatUtcOffset = (seconds) => {
      const n = Number(seconds);
      if (!Number.isFinite(n)) return "";
      const sign = n < 0 ? "-" : "+";
      const hours = Math.abs(n) / 3600;
      return `UTC${sign}${Number.isInteger(hours) ? hours : hours.toFixed(1)}`;
    };

    const setWorldMsg = (text, isError) => {
      worldMsg.textContent = text;
      worldMsg.classList.toggle("is-error", isError === true);
    };

    worldForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const city = worldInput.value.trim();

      // Empty search: tell the user, and never call the API.
      if (!city) {
        worldResult.hidden = true;
        setWorldMsg("Enter a city first.", true);
        return;
      }

      worldResult.hidden = true;
      setWorldMsg("Loading…", false);

      const alias = TIME_ALIASES[city.toLowerCase()];
      const target = alias || city;

      try {
        const res = await fetch(
          `${TIME_ENDPOINT}?city=${encodeURIComponent(target)}`
        );
        const data = await res.json().catch(() => null);

        if (!res.ok || !data || data.error || !data.datetime) {
          setWorldMsg("Couldn't find that city — check the spelling.", true);
          return;
        }

        worldPlace.textContent = alias ? city : data.query || city;
        worldClock.textContent = data.datetime || "";
        const offset = formatUtcOffset(data.offset_seconds) || data.offset_string || "";
        worldMeta.textContent = [data.weekday, data.timezone, offset]
          .filter(Boolean)
          .join(" · ");
        setWorldMsg("", false);
        worldResult.hidden = false;
      } catch (err) {
        setWorldMsg("Something went wrong — please try again.", true);
      }
    });
  }

  /* ---------- Projects: To-do planner ---------- */
  const todoForm = document.getElementById("todo-form");
  // On pages without the planner, stop here so shared features above keep working.
  if (!todoForm) return;
  const todoInput = document.getElementById("todo-input");
  const todoList = document.getElementById("todo-list");
  const todoEmpty = document.getElementById("todo-empty");
  const todoDateLabel = document.getElementById("todo-date");
  const todoCount = document.getElementById("todo-count");
  const todoSearch = document.getElementById("todo-search");
  const calGrid = document.getElementById("cal-grid");
  const calTitle = document.getElementById("cal-title");
  const calPrev = document.getElementById("cal-prev");
  const calNext = document.getElementById("cal-next");
  const emojiPicker = document.getElementById("emoji-picker");
  const priPicker = document.getElementById("pri-picker");

  const META_KEY = "projects-todo-meta"; // localStorage overlay: id -> { emoji, pri }
  const LS_TASKS_KEY = "projects-todo";   // localStorage fallback when Supabase is unavailable
  const SUPA_URL = "https://qsqwblmuwkpfwpfjzpvm.supabase.co";
  const SUPA_KEY = "sb_publishable_3CAt-OgwxHoXW96xJkdO-Q_a0cv8KO8";
  // Use the UMD global if the CDN script loaded; otherwise fall back to localStorage.
  const sb =
    typeof window !== "undefined" && window.supabase && typeof window.supabase.createClient === "function"
      ? window.supabase.createClient(SUPA_URL, SUPA_KEY)
      : null;
  const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';
  const X_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';
  const PRI_RANK = { high: 0, medium: 1, low: 2 };
  const PRI_LABEL = { low: "Low", medium: "Med", high: "High" };

  // tasks: [{ id, date, text, done, emoji, pri }]
  let tasks = [];
  let meta = {};
  try { meta = JSON.parse(localStorage.getItem(META_KEY)) || {}; } catch (e) { meta = {}; }
  function saveMeta() { localStorage.setItem(META_KEY, JSON.stringify(meta)); }

  const todoStatus = document.getElementById("todo-status");
  let statusTimer = null;
  function reportError(msg) {
    if (!todoStatus) return;
    todoStatus.textContent = msg;
    todoStatus.classList.add("is-error");
    if (statusTimer) clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      todoStatus.textContent = "";
      todoStatus.classList.remove("is-error");
    }, 3500);
  }

  // Normalize a stored object (Supabase row or local task) into an in-memory task
  function toTask(r) {
    const m = meta[r.id] || {};
    return {
      id: r.id,
      text: r.task != null ? r.task : (r.text || ""),
      done: r.is_complete != null ? !!r.is_complete : !!r.done,
      date: r.date || toKey(today),
      emoji: m.emoji || "",
      pri: PRI_RANK[m.pri] != null ? m.pri : "low",
    };
  }

  function loadLocalTasks() {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_TASKS_KEY)) || [];
      return raw.map(toTask).sort((a, b) => a.id - b.id);
    } catch (e) { return []; }
  }
  function saveLocalTasks() {
    localStorage.setItem(LS_TASKS_KEY, JSON.stringify(tasks));
  }

  async function loadTasks() {
    if (!sb) { tasks = loadLocalTasks(); return; }
    try {
      const { data, error } = await sb
        .from("todos")
        .select("id,task,is_complete,date,created_at")
        .order("created_at", { ascending: true });
      if (error) {
        reportError("Couldn't load tasks: " + (error.message || error));
        tasks = loadLocalTasks();
        return;
      }
      tasks = (data || []).map(toTask);
    } catch (e) {
      reportError("Couldn't load tasks: " + e.message);
      tasks = loadLocalTasks();
    }
  }

  async function dbSetDone(t) {
    if (!sb) { saveLocalTasks(); return; }
    const { error } = await sb.from("todos").update({ is_complete: t.done }).eq("id", t.id);
    if (error) reportError("Couldn't update task: " + (error.message || error));
  }
  async function dbSetText(t) {
    if (!sb) { saveLocalTasks(); return; }
    const { error } = await sb.from("todos").update({ task: t.text }).eq("id", t.id);
    if (error) reportError("Couldn't update task: " + (error.message || error));
  }
  async function dbRemove(t) {
    if (!sb) { saveLocalTasks(); delete meta[t.id]; saveMeta(); return; }
    const { error } = await sb.from("todos").delete().eq("id", t.id);
    if (error) reportError("Couldn't delete task: " + (error.message || error));
    else { delete meta[t.id]; saveMeta(); }
  }

  // Picker state (defaults match the .is-active buttons in the markup)
  let pickedEmoji = "";
  let pickedPri = "low";

  function selectOption(group, btn, attr, set) {
    group.querySelectorAll(".is-active").forEach((el) => el.classList.remove("is-active"));
    btn.classList.add("is-active");
    btn.setAttribute("aria-checked", "true");
    set(btn.getAttribute(attr));
  }

  emojiPicker.addEventListener("click", (e) => {
    const btn = e.target.closest(".emoji-opt");
    if (btn) selectOption(emojiPicker, btn, "data-emoji", (v) => (pickedEmoji = v));
  });
  priPicker.addEventListener("click", (e) => {
    const btn = e.target.closest(".pri-opt");
    if (btn) selectOption(priPicker, btn, "data-pri", (v) => (pickedPri = v));
  });

  function resetPickers() {
    pickedEmoji = "";
    pickedPri = "low";
    emojiPicker.querySelectorAll(".emoji-opt").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-emoji") === "");
    });
    priPicker.querySelectorAll(".pri-opt").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-pri") === "low");
    });
  }

  // Search filter state
  let searchQuery = "";
  todoSearch.addEventListener("input", () => {
    searchQuery = todoSearch.value.trim().toLowerCase();
    renderTasks();
  });

  const today = new Date();
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let selectedDate = toKey(today);

  function toKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }
  function fromKey(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  function renderCalendar() {
    calTitle.textContent = `${MONTHS[viewMonth]} ${viewYear}`;
    calGrid.innerHTML = "";

    const startDay = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Sun
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

    // Leading days from previous month (greyed, not selectable)
    for (let i = startDay - 1; i >= 0; i--) {
      calGrid.appendChild(makeDayCell(prevMonthDays - i, { other: true }));
    }
    // Current month days
    const todayKey = toKey(today);
    for (let d = 1; d <= daysInMonth; d++) {
      const key = toKey(new Date(viewYear, viewMonth, d));
      calGrid.appendChild(
        makeDayCell(d, {
          key,
          isToday: key === todayKey,
          isSelected: key === selectedDate,
          hasTask: tasks.some((t) => t.date === key),
        })
      );
    }
    // Trailing days to complete the last row
    const total = startDay + daysInMonth;
    const trailing = (7 - (total % 7)) % 7;
    for (let i = 1; i <= trailing; i++) {
      calGrid.appendChild(makeDayCell(i, { other: true }));
    }
  }

  function makeDayCell(num, opts = {}) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cal__day";
    btn.textContent = String(num);
    if (opts.other) btn.classList.add("is-other", "is-empty");
    if (opts.isToday) btn.classList.add("is-today");
    if (opts.isSelected) btn.classList.add("is-selected");
    if (opts.hasTask) {
      const dot = document.createElement("span");
      dot.className = "cal__day__dot";
      btn.appendChild(dot);
    }
    if (opts.key) {
      btn.setAttribute("data-date", opts.key);
      btn.setAttribute("aria-label", fromKey(opts.key).toDateString());
      btn.addEventListener("click", () => {
        selectedDate = opts.key;
        renderCalendar();
        renderTasks();
        todoInput.focus();
      });
    } else {
      btn.tabIndex = -1;
    }
    return btn;
  }

  function formatDateLabel(key) {
    const todayKey = toKey(today);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    if (key === todayKey) return "Today";
    if (key === toKey(tomorrow)) return "Tomorrow";
    return fromKey(key).toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function startEdit(t, span) {
    const input = document.createElement("input");
    input.type = "text";
    input.className = "todo__edit";
    input.value = t.text;
    input.maxLength = 140;
    input.setAttribute("aria-label", "Edit task");
    span.replaceWith(input);
    input.focus();
    input.select();

    let done = false;
    const commit = (apply) => {
      if (done) return;
      done = true;
      if (apply) {
        const next = input.value.trim();
        if (next && next !== t.text) {
          t.text = next;
          dbSetText(t);
        }
      }
      renderTasks();
    };

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); commit(true); }
      else if (e.key === "Escape") { e.preventDefault(); commit(false); }
    });
    input.addEventListener("blur", () => commit(true));
  }

  function renderTasks() {
    todoDateLabel.textContent = formatDateLabel(selectedDate);
    todoList.innerHTML = "";

    const allDayTasks = tasks.filter((t) => t.date === selectedDate);
    let dayTasks = allDayTasks;
    if (searchQuery) {
      dayTasks = allDayTasks.filter((t) => t.text.toLowerCase().includes(searchQuery));
    }
    dayTasks = dayTasks.sort((a, b) => {
      if (a.done !== b.done) return Number(a.done) - Number(b.done);
      const pa = PRI_RANK[a.pri] ?? 2;
      const pb = PRI_RANK[b.pri] ?? 2;
      if (pa !== pb) return pa - pb;
      return a.id - b.id;
    });

    dayTasks.forEach((t) => {
      const li = document.createElement("li");
      li.className = "todo__item" + (t.done ? " is-done" : "");

      const check = document.createElement("button");
      check.type = "button";
      check.className = "todo__check";
      check.setAttribute("aria-label", t.done ? "Mark as not done" : "Mark as done");
      check.innerHTML = CHECK_SVG;
      check.addEventListener("click", () => {
        t.done = !t.done;
        dbSetDone(t);
        renderTasks();
      });

      let em = null;
      if (t.emoji) {
        em = document.createElement("span");
        em.className = "todo__emoji";
        em.textContent = t.emoji;
        em.setAttribute("aria-hidden", "true");
      }

      const span = document.createElement("span");
      span.className = "todo__text";
      span.textContent = t.text;
      span.title = "Click to edit";
      span.addEventListener("click", () => startEdit(t, span));

      const pri = document.createElement("span");
      pri.className = "todo__pri";
      pri.setAttribute("data-pri", t.pri);
      pri.textContent = PRI_LABEL[t.pri];
      pri.title = `Priority: ${PRI_LABEL[t.pri]}`;

      const del = document.createElement("button");
      del.type = "button";
      del.className = "todo__del";
      del.setAttribute("aria-label", "Delete task");
      del.innerHTML = X_SVG;
      del.addEventListener("click", () => {
        tasks = tasks.filter((x) => x.id !== t.id);
        dbRemove(t);
        renderCalendar();
        renderTasks();
      });

      li.appendChild(check);
      if (em) li.appendChild(em);
      li.appendChild(span);
      li.appendChild(pri);
      li.appendChild(del);
      todoList.appendChild(li);
    });

    const done = dayTasks.filter((t) => t.done).length;
    const total = dayTasks.length;
    todoCount.textContent = total ? `${done} of ${total} tasks completed` : "";

    if (allDayTasks.length === 0) {
      todoEmpty.textContent = "No tasks yet — add one below.";
    } else if (dayTasks.length === 0) {
      todoEmpty.textContent = `No tasks match "${todoSearch.value.trim()}".`;
    }
    todoEmpty.classList.toggle("is-visible", dayTasks.length === 0);
  }

  todoForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = todoInput.value.trim();
    if (!text) return;
    if (!sb) {
      // localStorage fallback
      const id = Date.now();
      meta[id] = { emoji: pickedEmoji, pri: pickedPri };
      saveMeta();
      tasks.push(toTask({ id, task: text, is_complete: false, date: selectedDate }));
      saveLocalTasks();
      todoInput.value = "";
      resetPickers();
      renderCalendar();
      renderTasks();
      return;
    }
    const { data, error } = await sb
      .from("todos")
      .insert([{ task: text, is_complete: false, date: selectedDate }])
      .select("id,task,is_complete,date,created_at");
    if (error || !data || !data.length) {
      reportError("Couldn't save task: " + (error ? error.message || error : "no row returned"));
      return;
    }
    const row = data[0];
    meta[row.id] = { emoji: pickedEmoji, pri: pickedPri };
    saveMeta();
    tasks.push(toTask(row));
    todoInput.value = "";
    resetPickers();
    renderCalendar();
    renderTasks();
  });

  calPrev.addEventListener("click", () => {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    renderCalendar();
  });
  calNext.addEventListener("click", () => {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    renderCalendar();
  });

  todoEmpty.textContent = "Loading tasks…";
  todoEmpty.classList.add("is-visible");
  await loadTasks();
  renderCalendar();
  renderTasks();
})();
