(() => {
  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const formatMoney = (value) => {
    const n = Number(value || 0);
    return new Intl.NumberFormat("ru-RU").format(Math.round(n));
  };

  const todayRu = () => {
    const d = new Date();
    return new Intl.DateTimeFormat("ru-RU", { year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  };

  function setActiveNav() {
    const current = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    qsa(".nav a").forEach((a) => {
      const href = (a.getAttribute("href") || "").toLowerCase();
      if (!href) return;
      const isActive =
        href === current ||
        (current === "" && href === "index.html") ||
        (current.startsWith("machine-") && href === "../catalog.html");
      a.classList.toggle("is-active", isActive);
    });
  }

  function initBurger() {
    const burger = qs("[data-burger]");
    const nav = qs("[data-nav]");
    if (!burger || !nav) return;

    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    };

    burger.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
    window.addEventListener("resize", () => {
      if (window.innerWidth > 720) setOpen(false);
    });
    nav.addEventListener("click", (e) => {
      const link = e.target.closest("a");
      if (link) setOpen(false);
    });
  }

  function initModals() {
    const overlay = qs("[data-overlay]");
    if (!overlay) return;

    const closeAll = () => {
      qsa(".modal.is-open").forEach((m) => m.classList.remove("is-open"));
      overlay.classList.remove("is-open");
    };

    const openModal = (id) => {
      const modal = qs(id);
      if (!modal) return;
      modal.classList.add("is-open");
      overlay.classList.add("is-open");
      const first = qs("input, textarea, select, button", modal);
      if (first) first.focus({ preventScroll: true });
    };

    document.addEventListener("click", (e) => {
      const opener = e.target.closest("[data-modal-open]");
      if (opener) {
        e.preventDefault();
        openModal(opener.getAttribute("data-modal-open"));
        return;
      }
      const closer = e.target.closest("[data-modal-close]");
      if (closer) {
        e.preventDefault();
        closeAll();
        return;
      }
    });

    overlay.addEventListener("click", closeAll);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAll();
    });

    // Forms
    const authForm = qs("[data-auth-form]");
    if (authForm) {
      authForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(authForm);
        const login = (fd.get("login") || "").toString().trim();
        const pass = (fd.get("password") || "").toString();
        alert(`Имитация входа/регистрации\nЛогин: ${login}\nПароль: ${pass ? "••••••" : ""}`);
        authForm.reset();
        closeAll();
      });
    }

    const consultForm = qs("[data-consult-form]");
    if (consultForm) {
      consultForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(consultForm);
        const name = (fd.get("name") || "").toString().trim();
        const phone = (fd.get("phone") || "").toString().trim();
        const comment = (fd.get("comment") || "").toString().trim();
        alert(`Заявка на консультацию\nИмя: ${name}\nТелефон: ${phone}\nКомментарий: ${comment}`);
        consultForm.reset();
        closeAll();
      });
    }
  }

  function initFaq() {
    // Native <details> is used; nothing required.
  }

  function initCatalogFilter() {
    const wrap = qs("[data-catalog]");
    if (!wrap) return;

    const chips = qsa("[data-filter]", wrap);
    const cards = qsa("[data-tech-card]", wrap);
    if (!chips.length || !cards.length) return;

    const setFilter = (type) => {
      chips.forEach((c) => c.classList.toggle("is-active", c.getAttribute("data-filter") === type));
      cards.forEach((card) => {
        const t = card.getAttribute("data-type");
        const show = type === "all" || t === type;
        card.classList.toggle("tech-hidden", !show);
      });
    };

    chips.forEach((chip) => {
      chip.addEventListener("click", () => setFilter(chip.getAttribute("data-filter")));
    });

    setFilter("all");
  }

  function clampDays(n) {
    const v = Number(n);
    if (!Number.isFinite(v) || v <= 0) return 0;
    return Math.min(365, Math.floor(v));
  }

  function daysBetweenInclusive(startISO, endISO) {
    if (!startISO || !endISO) return 0;
    const start = new Date(startISO + "T00:00:00");
    const end = new Date(endISO + "T00:00:00");
    const diff = end.getTime() - start.getTime();
    if (!Number.isFinite(diff) || diff < 0) return 0;
    return Math.floor(diff / 86400000) + 1;
  }

  function initMachineCalculator() {
    const root = qs("[data-machine]");
    if (!root) return;

    const name = root.getAttribute("data-name") || "Техника";
    const pricePerDay = Number(root.getAttribute("data-price-per-day") || 0);

    const startEl = qs("[data-start]", root);
    const endEl = qs("[data-end]", root);
    const daysEl = qs("[data-days]", root);
    const daysOut = qs("[data-days-out]", root);
    const totalOut = qs("[data-total-out]", root);
    const perDayOut = qs("[data-per-day-out]", root);
    const bookBtn = qs("[data-book]", root);

    if (perDayOut) perDayOut.textContent = `${formatMoney(pricePerDay)} ₽/день`;

    let lastChange = "dates";

    const recalc = () => {
      const startISO = startEl ? startEl.value : "";
      const endISO = endEl ? endEl.value : "";

      let days = 0;
      if (lastChange === "days") {
        days = clampDays(daysEl ? daysEl.value : 0);
      } else {
        days = daysBetweenInclusive(startISO, endISO);
        if (daysEl) daysEl.value = days ? String(days) : "";
      }

      const total = days * pricePerDay;
      if (daysOut) daysOut.textContent = days ? `${days} дн.` : "—";
      if (totalOut) totalOut.textContent = total ? `${formatMoney(total)} ₽` : "—";

      if (bookBtn) bookBtn.disabled = !(days > 0 && pricePerDay > 0);
    };

    const onDatesChange = () => {
      lastChange = "dates";
      if (daysEl) daysEl.value = "";
      recalc();
    };
    const onDaysChange = () => {
      lastChange = "days";
      if (startEl) startEl.value = "";
      if (endEl) endEl.value = "";
      recalc();
    };

    startEl && startEl.addEventListener("change", onDatesChange);
    endEl && endEl.addEventListener("change", onDatesChange);
    daysEl && daysEl.addEventListener("input", onDaysChange);

    bookBtn &&
      bookBtn.addEventListener("click", () => {
        recalc();
        const days = clampDays(daysEl ? daysEl.value : 0);
        if (!days) return;

        const startISO = startEl ? startEl.value : "";
        const endISO = endEl ? endEl.value : "";
        const total = days * pricePerDay;

        const dateBlock =
          startISO && endISO
            ? `Период: ${startISO} — ${endISO}`
            : `Срок: ${days} дн.`;

        alert(
          `Бронирование\nТехника: ${name}\n${dateBlock}\nЦена: ${formatMoney(pricePerDay)} ₽/день\nИтого: ${formatMoney(
            total
          )} ₽`
        );
      });

    recalc();
  }

  function initReviews() {
    const page = qs("[data-reviews]");
    if (!page) return;

    const form = qs("[data-review-form]", page);
    const list = qs("[data-review-list]", page);
    if (!form || !list) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = (fd.get("name") || "").toString().trim();
      const text = (fd.get("text") || "").toString().trim();
      const rating = Math.max(1, Math.min(5, Number(fd.get("rating") || 5)));

      if (!name || !text) {
        alert("Заполните имя и текст отзыва.");
        return;
      }

      const item = document.createElement("article");
      item.className = "review";
      item.innerHTML = `
        <div class="review-top">
          <div>
            <div class="review-name"></div>
            <div class="stars" aria-label="Оценка"></div>
          </div>
          <div class="review-date"></div>
        </div>
        <p class="review-text"></p>
      `;
      qs(".review-name", item).textContent = name;
      qs(".review-date", item).textContent = todayRu();
      qs(".review-text", item).textContent = text;
      qs(".stars", item).textContent = "★★★★★".slice(0, rating) + "☆☆☆☆☆".slice(0, 5 - rating);

      list.prepend(item);
      form.reset();
      qs('[name="rating"]', form).value = "5";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    setActiveNav();
    initBurger();
    initModals();
    initFaq();
    initCatalogFilter();
    initMachineCalculator();
    initReviews();
  });
})();

