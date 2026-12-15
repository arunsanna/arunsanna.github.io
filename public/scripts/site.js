// Site interactivity. Served as a static same-origin file from /public so it
// stays external (Astro doesn't process public/), keeping CSP script-src 'self'.

/* ---------- Theme toggle (Dark / Light Operator) ---------- */
(function themeToggle() {
  const KEY = "arun-theme";
  const btn = document.querySelector("[data-theme-toggle]");
  const root = document.documentElement;
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  const currentTheme = () =>
    root.dataset.theme === "light" ? "light" : "dark";

  const applyTheme = (theme, persist) => {
    root.dataset.theme = theme;
    if (metaTheme) {
      metaTheme.setAttribute(
        "content",
        theme === "light" ? "#f6faf7" : "#0b0e0d",
      );
    }
    if (btn) {
      const isLight = theme === "light";
      btn.setAttribute("aria-pressed", String(isLight));
      btn.setAttribute(
        "aria-label",
        isLight ? "Switch to dark mode" : "Switch to light mode",
      );
    }
    if (persist) {
      try {
        window.localStorage.setItem(KEY, theme);
      } catch (_) {
        // Ignore storage errors in restricted environments.
      }
    }
  };

  applyTheme(currentTheme(), false);

  btn?.addEventListener("click", () => {
    const next = currentTheme() === "light" ? "dark" : "light";
    applyTheme(next, true);
  });
})();

/* ---------- Nav: elevate on scroll, mobile menu ---------- */
(function nav() {
  const navEl = document.querySelector("[data-nav]");
  const toggle = document.querySelector("[data-toggle]");
  const mobile = document.querySelector("[data-mobile]");

  if (navEl) {
    const onScroll = () => {
      if (window.scrollY > 24) navEl.setAttribute("data-scrolled", "");
      else navEl.removeAttribute("data-scrolled");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  const closeMenu = () => {
    toggle?.setAttribute("aria-expanded", "false");
    mobile?.removeAttribute("data-open");
    mobile?.setAttribute("hidden", "");
  };
  toggle?.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    if (open) {
      closeMenu();
    } else {
      toggle.setAttribute("aria-expanded", "true");
      mobile?.setAttribute("data-open", "");
      mobile?.removeAttribute("hidden");
    }
  });
  mobile
    ?.querySelectorAll("a")
    .forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle?.getAttribute("aria-expanded") === "true") {
      closeMenu();
      toggle.focus();
    }
  });
})();

/* ---------- Scroll-reveal (progressive enhancement) ---------- */
(function reveal() {
  const els = document.querySelectorAll("[data-reveal]");
  if (!els.length) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return; // leave visible

  // Only now hide-then-reveal: without this class, CSS keeps content visible.
  document.documentElement.classList.add("reveal-ready");

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          obs.unobserve(e.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
  );
  els.forEach((el) => obs.observe(el));
})();

/* ---------- Count-up stats ---------- */
(function counters() {
  const nums = document.querySelectorAll("[data-count-to]");
  if (!nums.length) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const format = (n) => n.toLocaleString("en-US");

  const run = (el) => {
    const target = Number(el.dataset.countTo) || 0;
    const suffix = el.dataset.suffix || "";
    if (reduce) {
      el.textContent = format(target) + suffix;
      return;
    }
    const dur = 1400;
    let start = null;
    const step = (ts) => {
      if (start === null) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = format(Math.round(target * eased)) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (!("IntersectionObserver" in window)) {
    nums.forEach(run);
    return;
  }
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          run(e.target);
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.6 },
  );
  nums.forEach((n) => obs.observe(n));
})();

/* ---------- Projects: keyboard-accessible tabs + tag filtering ---------- */
(function projects() {
  const root = document.querySelector("[data-projects]");
  if (!root) return;

  const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
  const panels = Array.from(root.querySelectorAll("[data-panel]"));

  const selectTab = (tab, focus) => {
    const id = tab.dataset.tab;
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p) => {
      if (p.dataset.panel === id) p.removeAttribute("hidden");
      else p.setAttribute("hidden", "");
    });
    if (focus) tab.focus();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectTab(tab, false));
    tab.addEventListener("keydown", (e) => {
      let next = i;
      if (e.key === "ArrowRight" || e.key === "ArrowDown")
        next = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
        next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      else return;
      e.preventDefault();
      selectTab(tabs[next], true);
    });
  });

  panels.forEach((panel) => {
    const chips = Array.from(panel.querySelectorAll(".chip"));
    const cards = Array.from(panel.querySelectorAll("[data-project]"));
    const groups = Array.from(panel.querySelectorAll("[data-group]"));
    const empty = panel.querySelector("[data-empty]");

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const filter = chip.dataset.filter || "all";
        chips.forEach((c) =>
          c.setAttribute("aria-pressed", String(c === chip)),
        );

        let visible = 0;
        cards.forEach((card) => {
          const tags = (card.dataset.tags || "").split(/\s+/);
          const show = filter === "all" || tags.includes(filter);
          card.toggleAttribute("hidden", !show);
          if (show) visible++;
        });
        groups.forEach((g) => {
          g.toggleAttribute(
            "hidden",
            !g.querySelector("[data-project]:not([hidden])"),
          );
        });
        empty?.toggleAttribute("hidden", visible !== 0);
      });
    });
  });
})();

/* ---------- Credentials Hub: domain, vendor, search, sort & view toggle ---------- */
(function certificationsHub() {
  const hub = document.querySelector("[data-certs-hub]");
  if (!hub) return;

  const domainBtns = Array.from(hub.querySelectorAll("[data-cert-domain]"));
  const vendorBtns = Array.from(hub.querySelectorAll("[data-cert-vendor]"));
  const viewBtns = Array.from(hub.querySelectorAll("[data-cert-view]"));
  const searchInput = hub.querySelector("[data-cert-search]");
  const sortSelect = hub.querySelector("[data-cert-sort]");
  const gridEl = hub.querySelector("[data-cert-grid]");
  const groupedEl = hub.querySelector("[data-cert-grouped]");
  const countEl = hub.querySelector("[data-cert-count]");
  const emptyEl = hub.querySelector("[data-cert-empty]");
  const resetBtn = hub.querySelector("[data-cert-reset]");

  const gridCards = gridEl
    ? Array.from(gridEl.querySelectorAll("[data-cert-card]"))
    : [];
  const totalCount = gridCards.length;
  const vendorGroups = groupedEl
    ? Array.from(groupedEl.querySelectorAll("[data-vendor-group]"))
    : [];

  const state = {
    domain: "all",
    vendor: "all",
    query: "",
    sort: "featured",
    view: "grid",
  };

  const matches = (card) => {
    const domains = (card.dataset.domains || "").split(/\s+/).filter(Boolean);
    const vendor = card.dataset.vendor || "";
    const hay = card.dataset.search || "";
    const domainOk = state.domain === "all" || domains.includes(state.domain);
    const vendorOk = state.vendor === "all" || vendor === state.vendor;
    const queryOk = !state.query || hay.includes(state.query);
    return domainOk && vendorOk && queryOk;
  };

  const comparator = (a, b) => {
    if (state.sort === "alpha") {
      return (a.dataset.title || "").localeCompare(b.dataset.title || "");
    }
    return Number(a.dataset.order || 0) - Number(b.dataset.order || 0);
  };

  const render = () => {
    let visibleCount = 0;
    if (gridEl) {
      const sorted = [...gridCards].sort(comparator);
      sorted.forEach((card) => {
        const ok = matches(card);
        card.toggleAttribute("hidden", !ok);
        if (ok) visibleCount++;
        gridEl.appendChild(card);
      });
    }

    vendorGroups.forEach((group) => {
      const list = group.querySelector("ul");
      const cards = Array.from(group.querySelectorAll("[data-cert-card]")).sort(
        comparator,
      );
      let groupVisible = 0;
      cards.forEach((card) => {
        const ok = matches(card);
        card.toggleAttribute("hidden", !ok);
        if (ok) groupVisible++;
        list?.appendChild(card);
      });
      group.toggleAttribute("hidden", groupVisible === 0);
      const badge = group.querySelector("[data-vgroup-count]");
      if (badge) badge.textContent = String(groupVisible);
    });

    const hasResults = visibleCount > 0;
    gridEl?.toggleAttribute("hidden", !hasResults || state.view !== "grid");
    groupedEl?.toggleAttribute("hidden", !hasResults || state.view !== "vendor");
    emptyEl?.toggleAttribute("hidden", hasResults);

    if (countEl) {
      countEl.textContent = `Showing ${visibleCount} of ${totalCount} active`;
    }
  };

  domainBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.domain = btn.dataset.certDomain || "all";
      domainBtns.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn)),
      );
      render();
    });
  });

  vendorBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.vendor = btn.dataset.certVendor || "all";
      vendorBtns.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn)),
      );
      render();
    });
  });

  viewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.view = btn.dataset.certView === "vendor" ? "vendor" : "grid";
      viewBtns.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn)),
      );
      render();
    });
  });

  searchInput?.addEventListener("input", () => {
    state.query = searchInput.value.trim().toLowerCase();
    render();
  });

  sortSelect?.addEventListener("change", () => {
    state.sort = sortSelect.value === "alpha" ? "alpha" : "featured";
    render();
  });

  resetBtn?.addEventListener("click", () => {
    state.domain = "all";
    state.vendor = "all";
    state.query = "";
    state.sort = "featured";
    if (searchInput) searchInput.value = "";
    if (sortSelect) sortSelect.value = "featured";
    domainBtns.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.certDomain === "all")),
    );
    vendorBtns.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.certVendor === "all")),
    );
    render();
  });

  render();
})();
