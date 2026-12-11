function escapeHTML(text) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, (char) => map[char]);
}

function formatDate(iso, options = { day: "numeric", month: "long", year: "numeric" }) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("pt-BR", options);
}

function debounce(fn, wait) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

function setActiveFilter(container, activeButton) {
  container.querySelectorAll(".filter-btn").forEach((button) => {
    const isActive = button === activeButton;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function watchBrokenImages(root) {
  root.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => img.classList.add("is-broken"), { once: true });
  });
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let revealObserver = null;

function initReveal() {
  if (prefersReducedMotion || !("IntersectionObserver" in window)) return;

  document.documentElement.classList.add("js-reveal");
  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
}

function observeReveal(elements) {
  if (!revealObserver) return;
  elements.forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i, 5) * 60}ms`;
    revealObserver.observe(el);
  });
}

function initNavbar() {
  const nav = document.getElementById("siteNav");
  const menu = document.getElementById("navMenu");
  const links = [...document.querySelectorAll(".nav-links .nav-link")];
  const collapse = bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false });

  links.forEach((link) => {
    link.addEventListener("click", () => {
      if (menu.classList.contains("show")) collapse.hide();
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("show")) collapse.hide();
  });

  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
        link.classList.toggle("active", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });

  sections.forEach((section) => spy.observe(section));

  window.addEventListener("scroll", () => {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (!atBottom) return;
    links.forEach((link, i) => {
      const isLast = i === links.length - 1;
      link.classList.toggle("active", isLast);
      if (isLast) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }, { passive: true });

  return nav;
}

function initScrollEffects(nav) {
  const backToTop = document.getElementById("backToTop");
  let ticking = false;

  function update() {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 40);
    backToTop.classList.toggle("is-visible", y > window.innerHeight * 0.8);
    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    document.querySelector(".brand").focus({ preventScroll: true });
  });

  update();
}

const SPFC_CREST = "https://upload.wikimedia.org/wikipedia/commons/6/6f/Brasao_do_Sao_Paulo_Futebol_Clube.svg";

function teamHTML(name, crestHTML) {
  return `<div class="team">${crestHTML}<span class="team-name">${escapeHTML(name)}</span></div>`;
}

function matchCardHTML(match) {
  const spfc = teamHTML("São Paulo", `<img class="team-crest" src="${SPFC_CREST}" alt="" width="56" height="56">`);
  const rival = teamHTML(
    match.opponent,
    `<span class="team-mono" style="background:${match.colors[0]};color:${match.colors[1]}" aria-hidden="true">${escapeHTML(match.short)}</span>`
  );
  const [home, away] = match.home ? [spfc, rival] : [rival, spfc];

  const day = formatDate(match.date, { day: "2-digit" });
  const month = formatDate(match.date, { month: "short" }).replace(".", "");
  const weekday = formatDate(match.date, { weekday: "short" }).replace(".", "");

  return `
    <div class="col-lg-6 reveal">
      <article class="match-card" aria-label="São Paulo contra ${escapeHTML(match.opponent)}, ${formatDate(match.date)}">
        <div class="match-date">
          <span class="weekday">${weekday}</span>
          <span class="day">${day}</span>
          <span class="month">${month}</span>
        </div>
        <div class="match-main">
          <div class="match-comp">
            <span><strong>${escapeHTML(match.competition)}</strong>, ${escapeHTML(match.round)}</span>
            <span class="${match.home ? "match-home" : ""}">${match.home ? "Em casa" : "Fora de casa"}</span>
          </div>
          <div class="match-teams">${home}<span class="match-vs">x</span>${away}</div>
          <div class="match-info">
            <span><i class="bi bi-clock" aria-hidden="true"></i>${escapeHTML(match.time)}</span>
            <span><i class="bi bi-geo-alt" aria-hidden="true"></i>${escapeHTML(match.venue)}</span>
          </div>
        </div>
      </article>
    </div>`;
}

function initMatches() {
  const grid = document.getElementById("matchesGrid");
  const upcoming = [...MATCHES].sort((a, b) => a.date.localeCompare(b.date));
  grid.innerHTML = upcoming.map(matchCardHTML).join("");
  observeReveal(grid.querySelectorAll(".reveal"));
  watchBrokenImages(grid);
}

const timelineState = { filter: "todos", index: 0 };

function initTrophies() {
  const row = document.getElementById("trophyRow");
  row.innerHTML = TROPHIES.map((t) => `
    <li class="trophy reveal">
      <span class="trophy-count">${t.count}</span>
      <span class="trophy-label">${escapeHTML(t.label)}</span>
      <span class="trophy-detail">${escapeHTML(t.detail)}</span>
    </li>`).join("");
  observeReveal(row.querySelectorAll(".reveal"));
}

function visibleTimeline() {
  return TIMELINE.filter((e) => timelineState.filter === "todos" || e.type === timelineState.filter);
}

function renderTimelineRail() {
  const rail = document.getElementById("timelineRail");
  const events = visibleTimeline();

  rail.innerHTML = events.map((event, i) => `
    <button type="button" class="tl-year${event.type === "titulo" ? " is-title" : ""}"
            role="tab" id="tl-tab-${i}" aria-controls="timelinePanel"
            aria-selected="${i === timelineState.index}" tabindex="${i === timelineState.index ? 0 : -1}"
            data-index="${i}">${event.year}</button>`).join("");
}

function showTimelineEvent(index, { focus = false } = {}) {
  const events = visibleTimeline();
  timelineState.index = (index + events.length) % events.length;
  const event = events[timelineState.index];

  const rail = document.getElementById("timelineRail");
  rail.querySelectorAll(".tl-year").forEach((tab, i) => {
    const selected = i === timelineState.index;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    if (selected) {
      const isHorizontal = rail.scrollWidth > rail.clientWidth;
      if (isHorizontal) rail.scrollTo({ left: tab.offsetLeft - rail.clientWidth / 2 + tab.offsetWidth / 2, behavior: "smooth" });
      else rail.scrollTo({ top: tab.offsetTop - rail.clientHeight / 2, behavior: "smooth" });
      if (focus) tab.focus({ preventScroll: true });
    }
  });

  const panel = document.getElementById("timelinePanel");
  panel.setAttribute("aria-labelledby", `tl-tab-${timelineState.index}`);
  panel.classList.remove("is-changing");
  panel.innerHTML = `
    <span class="tl-big" aria-hidden="true">${event.year}</span>
    <div class="tl-type">
      <span class="tag ${event.type === "titulo" ? "tag-verified" : "tag-cat"}">${event.type === "titulo" ? "Conquista" : "Marco do clube"}</span>
    </div>
    <h4>${escapeHTML(event.title)}</h4>
    <p>${escapeHTML(event.text)}</p>`;
  void panel.offsetWidth;
  panel.classList.add("is-changing");
}

function initTimeline() {
  const rail = document.getElementById("timelineRail");
  const filters = document.getElementById("timelineFilters");

  renderTimelineRail();
  showTimelineEvent(0);

  rail.addEventListener("click", (event) => {
    const tab = event.target.closest(".tl-year");
    if (tab) showTimelineEvent(Number(tab.dataset.index));
  });

  rail.addEventListener("keydown", (event) => {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (event.key in keys) {
      event.preventDefault();
      showTimelineEvent(timelineState.index + keys[event.key], { focus: true });
    } else if (event.key === "Home") {
      event.preventDefault();
      showTimelineEvent(0, { focus: true });
    } else if (event.key === "End") {
      event.preventDefault();
      showTimelineEvent(visibleTimeline().length - 1, { focus: true });
    }
  });

  document.getElementById("timelinePrev").addEventListener("click", () => showTimelineEvent(timelineState.index - 1));
  document.getElementById("timelineNext").addEventListener("click", () => showTimelineEvent(timelineState.index + 1));

  filters.addEventListener("click", (event) => {
    const button = event.target.closest(".filter-btn");
    if (!button) return;
    timelineState.filter = button.dataset.filter;
    timelineState.index = 0;
    setActiveFilter(filters, button);
    renderTimelineRail();
    showTimelineEvent(0);
  });
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateField(input, errorEl, message) {
  const valid = !message;
  input.classList.toggle("is-invalid", !valid);
  input.setAttribute("aria-invalid", String(!valid));
  if (errorEl) errorEl.textContent = message || "";
  return valid;
}

function nameError(value) {
  if (!value.trim()) return "Informe seu nome.";
  if (value.trim().length < 2) return "O nome precisa ter pelo menos 2 letras.";
  return "";
}

function emailError(value) {
  if (!value.trim()) return "Informe seu e-mail.";
  if (!EMAIL_PATTERN.test(value.trim())) return "Digite um e-mail válido, como nome@exemplo.com.";
  return "";
}

function initNewsletter() {
  const form = document.getElementById("newsletterForm");
  const name = document.getElementById("nlName");
  const email = document.getElementById("nlEmail");
  const consent = document.getElementById("nlConsent");
  const nameErr = document.getElementById("nlNameError");
  const emailErr = document.getElementById("nlEmailError");
  const result = document.getElementById("nlResult");

  name.addEventListener("input", () => name.classList.contains("is-invalid") && validateField(name, nameErr, nameError(name.value)));
  email.addEventListener("input", () => email.classList.contains("is-invalid") && validateField(email, emailErr, emailError(email.value)));
  consent.addEventListener("change", () => consent.checked && validateField(consent, null, ""));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    result.innerHTML = "";

    const okName = validateField(name, nameErr, nameError(name.value));
    const okEmail = validateField(email, emailErr, emailError(email.value));
    const okConsent = validateField(consent, null, consent.checked ? "" : "required");

    if (!(okName && okEmail && okConsent)) {
      form.querySelector(".is-invalid").focus();
      return;
    }

    const firstName = name.value.trim().split(/\s+/)[0];
    result.innerHTML = `
      <i class="bi bi-check-circle-fill" aria-hidden="true"></i>
      <span><strong>Tudo certo, ${escapeHTML(firstName)}.</strong>
      Os dados foram validados, mas esta é uma demonstração local: nenhuma informação foi enviada ou armazenada.</span>`;
    form.reset();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initReveal();

  const nav = initNavbar();
  initScrollEffects(nav);

  initNews();
  initMatches();
  initPlayers();
  initTrophies();
  initTimeline();
  initNewsletter();

  const staticBlocks = document.querySelectorAll(".section-head, .history-intro, .timeline, .stadium-photo, .stadium .col-lg-5, .curiosity, .newsletter .row");
  staticBlocks.forEach((el) => el.classList.add("reveal"));
  observeReveal(staticBlocks);

  watchBrokenImages(document);
});
