(() => {
  "use strict";

  const BATCH = 240;
  const $ = (id) => document.getElementById(id);
  const els = {
    q: $("q"), grid: $("grid"), sentinel: $("sentinel"), count: $("count"), empty: $("empty"),
    setChips: $("set-chips"), variantChips: $("variant-chips"), codeSet: $("code-set"), codeVariant: $("code-variant"),
    panel: $("panel"), preview: $("panel-preview"), size: $("panel-size"), sizeOut: $("panel-size-out"),
    name: $("panel-name"), meta: $("panel-meta"), code: $("panel-code"), tags: $("panel-tags"),
    copyHelper: $("copy-helper"), copySvg: $("copy-svg"), download: $("download-svg"), toast: $("toast"),
  };

  let sets = [];
  let setById = {};
  let icons = [];
  let results = [];
  let rendered = 0;
  let current = null;
  let currentSvg = "";
  const state = { q: "", set: "", variant: "" };

  const numberFmt = new Intl.NumberFormat("pt-BR");
  const iconPath = (i) => `icons/${i.set}/${i.variant}/${i.name}.svg`;

  function readUrl() {
    const p = new URLSearchParams(location.search);
    state.q = p.get("q") || "";
    state.set = setById[p.get("set")] ? p.get("set") : "";
    const v = p.get("variant");
    state.variant = state.set && setById[state.set].variants.includes(v) ? v : (state.set ? setById[state.set].default_variant : "");
  }

  function writeUrl() {
    const p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.set) p.set("set", state.set);
    if (state.set && state.variant !== setById[state.set].default_variant) p.set("variant", state.variant);
    const qs = p.toString();
    history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
  }

  function score(icon, q, qName) {
    if (!q) return 1;
    if (icon.name === qName) return 100;
    if (icon.name.startsWith(qName)) return 80;
    if (icon.name.includes(qName)) return 60;
    if (icon.tags.some((t) => t === q)) return 40;
    if (icon.tags.some((t) => t.includes(q))) return 20;
    return 0;
  }

  function filter() {
    const q = state.q.trim().toLowerCase();
    const qName = q.replace(/[\s_]+/g, "-");
    const scored = [];
    for (const icon of icons) {
      if (state.set) {
        if (icon.set !== state.set || icon.variant !== state.variant) continue;
      } else if (icon.variant !== setById[icon.set].default_variant) {
        continue;
      }
      const s = score(icon, q, qName);
      if (s > 0) scored.push([s, icon]);
    }
    if (q) scored.sort((a, b) => b[0] - a[0]);
    results = scored.map((x) => x[1]);
    rendered = 0;
    els.grid.textContent = "";
    renderMore();
    const n = numberFmt.format(results.length);
    els.count.textContent = results.length === 1 ? "1 ícone" : `${n} ícones`;
    els.empty.hidden = results.length > 0;
  }

  function renderMore() {
    const frag = document.createDocumentFragment();
    const end = Math.min(results.length, rendered + BATCH);
    for (let i = rendered; i < end; i++) {
      const icon = results[i];
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tile";
      btn.dataset.index = String(i);
      btn.setAttribute("aria-label", `${icon.name} (${setById[icon.set].label}, ${icon.variant})`);
      const glyph = document.createElement("span");
      glyph.className = "glyph";
      glyph.style.setProperty("--src", `url("${new URL(iconPath(icon), document.baseURI).href}")`);
      const name = document.createElement("span");
      name.className = "tile-name";
      name.textContent = icon.name;
      btn.append(glyph, name);
      if (!state.set) {
        const tag = document.createElement("span");
        tag.className = "tile-set";
        tag.textContent = setById[icon.set].label;
        btn.append(tag);
      }
      li.append(btn);
      frag.append(li);
    }
    els.grid.append(frag);
    rendered = end;
  }

  function chip(label, pressed, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = label;
    b.setAttribute("aria-pressed", String(pressed));
    b.addEventListener("click", onClick);
    return b;
  }

  function renderChips() {
    els.setChips.textContent = "";
    els.setChips.append(chip("Todos", !state.set, () => selectSet("")));
    for (const s of sets) els.setChips.append(chip(s.label, state.set === s.id, () => selectSet(s.id)));

    els.variantChips.textContent = "";
    if (state.set && setById[state.set].variants.length > 1) {
      for (const v of setById[state.set].variants) {
        els.variantChips.append(chip(`:${v}`, state.variant === v, () => selectVariant(v)));
      }
    }
    els.codeSet.textContent = state.set ? `, set: :${state.set}` : "";
    const showVariant = state.set && state.variant !== setById[state.set].default_variant;
    els.codeVariant.textContent = showVariant ? `, variant: :${state.variant}` : "";
  }

  function selectSet(id) {
    state.set = id;
    state.variant = id ? setById[id].default_variant : "";
    update();
  }

  function selectVariant(v) {
    state.variant = v;
    update();
  }

  function update() {
    renderChips();
    filter();
    writeUrl();
  }

  function sizeInput() {
    const len = Math.max(els.q.value.length, els.q.placeholder.length);
    els.q.style.width = `${len}ch`;
  }

  function helperFor(icon) {
    const parts = [`icon "${icon.name}"`, `set: :${icon.set}`];
    if (icon.variant !== setById[icon.set].default_variant) parts.push(`variant: :${icon.variant}`);
    return `<%= ${parts.join(", ")} %>`;
  }

  function sizedSvg(size) {
    return currentSvg.replace(/^<svg\b/, `<svg width="${size}" height="${size}"`);
  }

  function renderPreview() {
    const size = els.size.value;
    els.sizeOut.textContent = `${size}px`;
    els.preview.innerHTML = currentSvg ? sizedSvg(size) : "";
  }

  async function openPanel(icon) {
    current = icon;
    currentSvg = "";
    const set = setById[icon.set];
    els.name.textContent = icon.name;
    els.meta.textContent = `${set.label} · ${icon.variant} · licença ${set.license}`;
    els.code.textContent = helperFor(icon);
    els.tags.textContent = icon.tags.length ? `Tags: ${icon.tags.join(", ")}` : "";
    els.download.href = iconPath(icon);
    els.download.setAttribute("download", `${icon.name}.svg`);
    renderPreview();
    if (!els.panel.open) els.panel.showModal();
    try {
      const res = await fetch(iconPath(icon));
      if (!res.ok) throw new Error(res.statusText);
      const text = (await res.text()).trim();
      if (current === icon && text.startsWith("<svg")) {
        currentSvg = text;
        renderPreview();
      }
    } catch {
      els.preview.textContent = "Não foi possível carregar a prévia.";
    }
  }

  async function copy(text, message) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.append(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast(message);
  }

  let toastTimer;
  function toast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 1600);
  }

  function bind() {
    let debounce;
    els.q.addEventListener("input", () => {
      sizeInput();
      clearTimeout(debounce);
      debounce = setTimeout(() => { state.q = els.q.value; filter(); writeUrl(); }, 100);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement !== els.q && !els.panel.open &&
          !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
        e.preventDefault();
        els.q.focus();
        els.q.select();
      }
    });
    els.grid.addEventListener("click", (e) => {
      const tile = e.target.closest(".tile");
      if (tile) openPanel(results[Number(tile.dataset.index)]);
    });
    els.empty.addEventListener("click", (e) => {
      const t = e.target.closest("[data-try]");
      if (!t) return;
      els.q.value = t.dataset.try;
      state.q = t.dataset.try;
      state.set = "";
      state.variant = "";
      sizeInput();
      update();
    });
    els.size.addEventListener("input", renderPreview);
    els.copyHelper.addEventListener("click", () => current && copy(helperFor(current), "Helper copiado"));
    els.copySvg.addEventListener("click", () => currentSvg && copy(sizedSvg(els.size.value), "SVG copiado"));
    els.panel.addEventListener("click", (e) => { if (e.target === els.panel) els.panel.close(); });

    new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting) && rendered < results.length) renderMore();
    }, { rootMargin: "800px" }).observe(els.sentinel);
  }

  async function init() {
    bind();
    sizeInput();
    els.count.textContent = "Carregando ícones…";
    try {
      const res = await fetch("data/icons.json");
      if (!res.ok) throw new Error(res.statusText);
      const data = await res.json();
      sets = data.sets;
      setById = Object.fromEntries(sets.map((s) => [s.id, s]));
      icons = data.icons.map(([name, set, variant, tags]) => ({ name, set, variant, tags }));
    } catch {
      els.count.textContent = "Não foi possível carregar a lista de ícones. Recarregue a página.";
      return;
    }
    readUrl();
    els.q.value = state.q;
    sizeInput();
    update();
  }

  init();
})();
