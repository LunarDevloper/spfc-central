let squadFilter = "todos";

function playerPortraitSVG(player, index) {
  const clipId = `shirt-${index}`;
  return `
    <div class="player-portrait" aria-hidden="true">
      <span class="big-number">${player.number}</span>
      <svg viewBox="0 0 200 190" focusable="false">
        <defs>
          <clipPath id="${clipId}">
            <path d="M12 190 C14 150 32 124 70 113 Q100 104 130 113 C168 124 186 150 188 190 Z"/>
          </clipPath>
        </defs>
        <rect x="86" y="88" width="28" height="26" rx="6" fill="#1C1C1C"/>
        <ellipse cx="100" cy="60" rx="32" ry="37" fill="#1C1C1C"/>
        <g clip-path="url(#${clipId})">
          <rect x="0" y="100" width="200" height="90" fill="#FFFFFF"/>
          <rect x="0" y="140" width="200" height="12" fill="#E30613"/>
          <rect x="0" y="152" width="200" height="10" fill="#FFFFFF"/>
          <rect x="0" y="162" width="200" height="12" fill="#111111"/>
          <path d="M84 108 L100 126 L116 108" fill="none" stroke="#1C1C1C" stroke-width="5" stroke-linejoin="round"/>
        </g>
        <path d="M12 190 C14 150 32 124 70 113 Q100 104 130 113 C168 124 186 150 188 190" fill="none" stroke="#1C1C1C" stroke-width="3"/>
      </svg>
    </div>`;
}

function playerCardHTML(player, index) {
  const media = player.photo
    ? `<img src="${player.photo}" alt="Foto de ${escapeHTML(player.name)}" loading="lazy">`
    : playerPortraitSVG(player, index);

  const nationality = player.nationality
    ? `<p class="player-nat"><i class="bi bi-flag" aria-hidden="true"></i>${escapeHTML(player.nationality)}</p>`
    : "";

  return `
    <div class="col-6 col-md-4 col-lg-3 reveal">
      <article class="card player-card">
        <div class="player-photo">${media}</div>
        <div class="player-body">
          <span class="player-number" aria-label="Camisa ${player.number}">${player.number}</span>
          <h3 class="player-name">${escapeHTML(player.name)}</h3>
          <p class="player-role">${escapeHTML(player.role)}</p>
          ${nationality}
        </div>
      </article>
    </div>`;
}

function renderPlayers() {
  const grid = document.getElementById("squadGrid");
  const count = document.getElementById("squadCount");

  const list = PLAYERS
    .filter((p) => squadFilter === "todos" || p.position === squadFilter)
    .sort((a, b) => a.number - b.number);

  grid.innerHTML = list.map(playerCardHTML).join("");
  count.textContent = `${list.length} ${list.length === 1 ? "jogador" : "jogadores"}`;

  observeReveal(grid.querySelectorAll(".reveal"));
  watchBrokenImages(grid);
}

function renderSquadFilters() {
  const container = document.getElementById("squadFilters");
  const filters = { todos: "Todos", ...POSITIONS };

  container.innerHTML = Object.entries(filters)
    .map(([key, label]) => {
      const total = key === "todos" ? PLAYERS.length : PLAYERS.filter((p) => p.position === key).length;
      const active = key === squadFilter;
      return `<button type="button" class="filter-btn${active ? " is-active" : ""}" data-filter="${key}" aria-pressed="${active}">
                ${label}<span class="count">${total}</span>
              </button>`;
    })
    .join("");

  container.addEventListener("click", (event) => {
    const button = event.target.closest(".filter-btn");
    if (!button) return;
    squadFilter = button.dataset.filter;
    setActiveFilter(container, button);
    renderPlayers();
  });
}

function initPlayers() {
  renderSquadFilters();
  renderPlayers();
}
