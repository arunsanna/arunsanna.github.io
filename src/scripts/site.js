// Site interactivity. Loaded by Base.astro as a processed script: Astro bundles
// and minifies it into an external /_astro/*.js file, keeping CSP script-src 'self'.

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
    // Threshold 0: a section taller than the screen can never show a set
    // fraction of itself, so any higher value could leave it hidden for good.
    { rootMargin: "0px 0px -8% 0px", threshold: 0 },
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

  // Support deep links from the Cmd+K palette (e.g. /about?vendor=nvidia#certifications).
  const urlVendor = new URLSearchParams(window.location.search).get("vendor");
  if (urlVendor) {
    const matchBtn = vendorBtns.find((b) => b.dataset.certVendor === urlVendor);
    if (matchBtn) {
      state.vendor = urlVendor;
      vendorBtns.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === matchBtn)),
      );
    }
  }

  render();
})();

/* ---------- Shared Operator Toast + Clipboard Copy ---------- */
const operatorUI = (function initOperatorUI() {
  const toast = document.querySelector("[data-toast]");
  const toastText = document.querySelector("[data-toast-text]");
  let timer = null;

  const showToast = (msg) => {
    if (!toast || !toastText) return;
    toastText.textContent = msg;
    toast.removeAttribute("hidden");
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      toast.setAttribute("hidden", "");
    }, 2800);
  };

  const copyText = async (text, label) => {
    if (!text) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(label || "Copied to clipboard");
        return;
      }
      showToast(label || "Copied to clipboard");
    } catch (_) {
      showToast(label || "Copied to clipboard");
    }
  };

  document.querySelectorAll("[data-copy-text]").forEach((btn) => {
    btn.addEventListener("click", () => {
      copyText(btn.dataset.copyText || "", btn.dataset.copyLabel || "Copied");
    });
  });

  return { showToast, copyText };
})();

/* ---------- Interactive Hero Terminal (AgentMesh simulator + live /api/status) ---------- */
(function heroTerminal() {
  const root = document.querySelector("[data-hero-terminal]");
  if (!root) return;

  const log = root.querySelector("[data-term-log]");
  const form = root.querySelector("[data-term-form]");
  const input = root.querySelector("[data-term-input]");
  const resetBtn = document.querySelector("[data-term-reset]");
  const chips = Array.from(root.querySelectorAll("[data-term-cmd]"));
  if (!log || !form || !input) return;

  const initialHtml = log.innerHTML;
  const history = [];
  let historyIdx = -1;

  const AGENTMESH_BIBTEX = `@inproceedings{sanna2026agentmesh,
  author    = {Sanna, Arun},
  title     = {AgentMesh: An OPA Policy Proxy for MCP Agent Traffic},
  booktitle = {Proc. 42nd IEEE ACSAC 2026, Case Studies},
  year      = {2026},
  note      = {Best Case Studies Presentation Award}
}`;

  const appendEntry = (cmd, lines) => {
    const wrap = document.createElement("div");
    wrap.className = "term__line";

    const pCmd = document.createElement("p");
    pCmd.className = "term__cmd";
    const pr = document.createElement("span");
    pr.className = "term__prompt";
    pr.textContent = "$";
    pCmd.append(pr, document.createTextNode(" " + cmd));
    wrap.appendChild(pCmd);

    lines.forEach((line) => {
      const pOut = document.createElement("p");
      pOut.className = "term__out" + (line.tone ? ` term__out--${line.tone}` : "");
      if (line.glyph) {
        const g = document.createElement("span");
        g.className = line.tone === "deny" ? "term__out--deny" : "term__check";
        g.textContent = line.glyph + " ";
        pOut.appendChild(g);
      }
      pOut.appendChild(document.createTextNode(line.text));
      wrap.appendChild(pOut);
    });

    log.appendChild(wrap);
    log.scrollTop = log.scrollHeight;
    resetBtn?.removeAttribute("hidden");
  };

  const runCommand = async (raw) => {
    const cmd = raw.trim();
    if (!cmd) return;
    history.push(cmd);
    historyIdx = history.length;
    const lower = cmd.toLowerCase();

    if (lower === "clear" || lower === "reset") {
      log.innerHTML = initialHtml;
      resetBtn?.setAttribute("hidden", "");
      return;
    }

    if (lower === "agentmesh allow" || lower === "allow") {
      appendEntry("agentmesh eval --tool claims.read_summary --scope aggregate", [
        { glyph: "✓", tone: "allow", text: "DECISION: ALLOW · 1.4ms · policy: mcp.scope.min_privilege" },
        { tone: "meta", text: "caller=analyst-agent · pii_fields=redacted · audit=sha256:9c4e1a" },
      ]);
      return;
    }

    if (lower === "agentmesh deny" || lower === "deny") {
      appendEntry('agentmesh eval --tool shell.exec --arg "curl https://exfil.invalid"', [
        { glyph: "✕", tone: "deny", text: "DECISION: DENY · 0.9ms · rule: mcp.egress.block_untrusted" },
        { tone: "meta", text: "threat=PROMPT_INJECTION/EGRESS · tool_blocked=true · audit=sha256:f2a70c" },
      ]);
      return;
    }

    if (lower === "cluster status" || lower === "status") {
      const t0 = performance.now();
      try {
        const res = await fetch("/api/status", { headers: { Accept: "application/json" } });
        const rtt = Math.max(1, Math.round(performance.now() - t0));
        const data = await res.json();
        const up = typeof data.uptimeSec === "number" ? ` · uptime ${data.uptimeSec}s` : "";
        appendEntry("curl -s https://arunsanna.com/api/status", [
          {
            glyph: "✓",
            tone: "allow",
            text: `HTTP ${res.status} · ${data.runtime || "forge-k3s"} · ${data.stack || "astro+fastify"} · ${rtt}ms${up}`,
          },
          { tone: "meta", text: `service=${data.service || "arunsanna-site"} · csp=script-src:'self'` },
        ]);
      } catch (_) {
        appendEntry("curl -s /api/status", [
          { glyph: "✕", tone: "deny", text: "Unable to reach /api/status from current session." },
        ]);
      }
      return;
    }

    if (lower === "papers bibtex" || lower === "bibtex") {
      appendEntry("scholar bibtex --paper agentmesh-acsac-2026", [
        { glyph: "✓", tone: "allow", text: "@inproceedings{sanna2026agentmesh, ACSAC 2026 · Best Case Studies Award}" },
        { tone: "meta", text: "Sole Author: Arun Sanna · copied full BibTeX entry to clipboard." },
      ]);
      operatorUI.copyText(AGENTMESH_BIBTEX, "Copied AgentMesh BibTeX (ACSAC 2026)");
      return;
    }

    if (lower === "whoami") {
      appendEntry("whoami", [
        { glyph: "✓", text: "Arun Sanna — Enterprise AI Architect & Security Researcher" },
        { tone: "meta", text: "USAF Platform One · CMS · FDA · Department of Labor · Private Sector" },
      ]);
      return;
    }

    if (lower === "certs") {
      appendEntry("creds list --active", [
        { glyph: "✓", text: "11 active certs across Google Cloud, AWS, Azure, Anthropic, CNCF, NVIDIA" },
        { tone: "meta", text: "Visit /about#certifications or press Cmd+K to filter by vendor." },
      ]);
      return;
    }

    if (lower === "theme") {
      document.querySelector("[data-theme-toggle]")?.click();
      const now = document.documentElement.dataset.theme === "light" ? "light" : "dark";
      appendEntry("theme toggle", [
        { glyph: "✓", text: `Switched Operator theme to ${now} mode.` },
      ]);
      return;
    }

    if (lower === "help") {
      appendEntry("help", [
        { glyph: "✓", text: "Commands: agentmesh allow | agentmesh deny | cluster status | papers bibtex" },
        { tone: "meta", text: "Also: whoami | certs | theme | clear (or press Cmd+K anywhere)" },
      ]);
      return;
    }

    appendEntry(cmd, [
      { glyph: "✕", tone: "deny", text: `unknown command "${cmd}" — try "help" or click a preset below.` },
    ]);
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = input.value;
    input.value = "";
    runCommand(val);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      historyIdx = Math.max(0, historyIdx - 1);
      input.value = history[historyIdx] || "";
    } else if (e.key === "ArrowDown" && history.length) {
      e.preventDefault();
      historyIdx = Math.min(history.length, historyIdx + 1);
      input.value = history[historyIdx] || "";
    }
  });

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const cmd = chip.dataset.termCmd || "";
      runCommand(cmd);
    });
  });

  resetBtn?.addEventListener("click", () => {
    log.innerHTML = initialHtml;
    resetBtn.setAttribute("hidden", "");
  });
})();

/* ---------- Global Cmd+K Operator Command Palette ---------- */
(function commandPalette() {
  const modal = document.querySelector("[data-cmdk]");
  if (!modal) return;

  const input = modal.querySelector("[data-cmdk-input]");
  const items = Array.from(modal.querySelectorAll("[data-cmdk-item]"));
  const groups = Array.from(modal.querySelectorAll("[data-cmdk-group]"));
  const empty = modal.querySelector("[data-cmdk-empty]");
  const openBtns = Array.from(document.querySelectorAll("[data-cmdk-open]"));
  const closeEls = Array.from(modal.querySelectorAll("[data-cmdk-close]"));

  let activeIndex = 0;
  let lastFocused = null;

  const visibleItems = () => items.filter((el) => !el.hasAttribute("hidden"));

  const setActive = (idx) => {
    const vis = visibleItems();
    items.forEach((el) => el.setAttribute("aria-selected", "false"));
    if (!vis.length) {
      activeIndex = -1;
      return;
    }
    activeIndex = ((idx % vis.length) + vis.length) % vis.length;
    const active = vis[activeIndex];
    active.setAttribute("aria-selected", "true");
    active.scrollIntoView({ block: "nearest" });
  };

  const filter = (raw) => {
    const q = raw.trim().toLowerCase();
    let count = 0;
    items.forEach((el) => {
      const hay = el.dataset.search || "";
      const ok = !q || q.split(/\s+/).every((part) => hay.includes(part));
      el.toggleAttribute("hidden", !ok);
      if (ok) count++;
    });
    groups.forEach((g) => {
      const hasVis = Boolean(g.querySelector("[data-cmdk-item]:not([hidden])"));
      g.toggleAttribute("hidden", !hasVis);
    });
    empty?.toggleAttribute("hidden", count > 0);
    setActive(0);
  };

  const open = () => {
    lastFocused = document.activeElement;
    modal.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
    if (input) {
      input.value = "";
      filter("");
      input.focus();
    }
  };

  const close = () => {
    modal.setAttribute("hidden", "");
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  };

  const execute = async (el) => {
    const kind = el.dataset.kind;
    const href = el.dataset.href;
    close();

    if (kind === "theme") {
      document.querySelector("[data-theme-toggle]")?.click();
      const now = document.documentElement.dataset.theme === "light" ? "Light" : "Dark";
      operatorUI.showToast(`Switched to ${now} Operator theme`);
    } else if (kind === "copy") {
      operatorUI.copyText(el.dataset.copyText || "", el.dataset.copyLabel || "Copied");
    } else if (kind === "status") {
      const t0 = performance.now();
      try {
        const res = await fetch("/api/status");
        const rtt = Math.max(1, Math.round(performance.now() - t0));
        const data = await res.json();
        operatorUI.showToast(`${data.runtime || "forge-k3s"} · HTTP ${res.status} · ${rtt}ms`);
      } catch (_) {
        operatorUI.showToast("Cluster status endpoint unreachable");
      }
    } else if (kind === "external" && href) {
      window.open(href, "_blank", "noopener");
    } else if (kind === "link" && href) {
      window.location.href = href;
    }
  };

  openBtns.forEach((btn) => btn.addEventListener("click", open));
  closeEls.forEach((el) => el.addEventListener("click", close));
  items.forEach((el) => {
    el.addEventListener("click", () => execute(el));
    el.addEventListener("mouseenter", () => {
      const idx = visibleItems().indexOf(el);
      if (idx >= 0) setActive(idx);
    });
  });

  input?.addEventListener("input", () => filter(input.value));
  input?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive(activeIndex + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(activeIndex - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const vis = visibleItems();
      if (vis[activeIndex]) execute(vis[activeIndex]);
    }
  });

  document.addEventListener("keydown", (e) => {
    const isOpen = !modal.hasAttribute("hidden");
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (isOpen) close();
      else open();
      return;
    }
    if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      close();
      return;
    }
    if (
      e.key === "/" &&
      !isOpen &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey &&
      !(e.target instanceof HTMLInputElement) &&
      !(e.target instanceof HTMLTextAreaElement) &&
      !(e.target instanceof HTMLSelectElement)
    ) {
      e.preventDefault();
      open();
    }
  });
})();

/* ---------- Interactive AgentMesh Architecture Blueprint (/research) ---------- */
(function archDiagram() {
  const box = document.querySelector("[data-arch-diagram]");
  if (!box) return;

  const nodes = Array.from(box.querySelectorAll("[data-arch-node]"));
  const outStep = box.querySelector("[data-arch-out-step]");
  const outLabel = box.querySelector("[data-arch-out-label]");
  const outDetail = box.querySelector("[data-arch-out-detail]");
  const outControl = box.querySelector("[data-arch-out-control]");

  const select = (node) => {
    nodes.forEach((n) => n.setAttribute("aria-selected", String(n === node)));
    if (outStep) {
      outStep.textContent = `${node.dataset.archStep || ""} · ${node.dataset.archBoundary || ""}`;
    }
    if (outLabel) outLabel.textContent = node.dataset.archLabel || "";
    if (outDetail) outDetail.textContent = node.dataset.archDetail || "";
    if (outControl) outControl.textContent = node.dataset.archControl || "";
  };

  nodes.forEach((node) => {
    node.addEventListener("click", () => select(node));
    node.addEventListener("mouseenter", () => select(node));
  });
})();

/* ---------- Cursor-Reactive Radial Spotlight on .card ---------- */
(function cardSpotlight() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.matchMedia("(pointer: coarse)").matches) return;

  document.addEventListener(
    "pointermove",
    (e) => {
      const card = e.target instanceof Element ? e.target.closest(".card") : null;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    },
    { passive: true },
  );
})();

/* ---------- Live Forge k3s Footer Telemetry ---------- */
(function footerTelemetry() {
  const textEl = document.querySelector("[data-cluster-status-text]");
  if (!textEl) return;

  const t0 = performance.now();
  fetch("/api/status", { headers: { Accept: "application/json" } })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!data || !data.ok) return;
      const rtt = Math.max(1, Math.round(performance.now() - t0));
      textEl.textContent = `${data.runtime || "forge-k3s"} · live · ${rtt}ms`;
    })
    .catch(() => {
      // Keep static fallback text silently.
    });
})();
