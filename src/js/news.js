const newsState = {
  category: "todas",
  query: "",
};

let newsModal = null;

function normalizeText(text) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function getFilteredNews() {
  const query = normalizeText(newsState.query.trim());

  return NEWS
    .filter((item) => newsState.category === "todas" || item.category === newsState.category)
    .filter((item) => {
      if (!query) return true;
      const haystack = normalizeText(`${item.title} ${item.summary} ${item.body.join(" ")}`);
      return haystack.includes(query);
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

function renderNewsFilters() {
  const container = document.getElementById("newsFilters");
  const categories = { todas: "Todas", ...NEWS_CATEGORIES };

  container.innerHTML = Object.entries(categories)
    .map(([key, label]) => {
      const total = key === "todas" ? NEWS.length : NEWS.filter((n) => n.category === key).length;
      const active = key === newsState.category;
      return `<button type="button" class="filter-btn${active ? " is-active" : ""}" data-filter="${key}" aria-pressed="${active}">
                ${escapeHTML(label)}<span class="count">${total}</span>
              </button>`;
    })
    .join("");

  container.addEventListener("click", (event) => {
    const button = event.target.closest(".filter-btn");
    if (!button) return;
    newsState.category = button.dataset.filter;
    setActiveFilter(container, button);
    renderNews();
  });
}

function newsTags(item) {
  const sourceTag = item.demo
    ? `<span class="tag tag-demo">Demonstrativa</span>`
    : `<span class="tag tag-verified">Fato verificado</span>`;
  return `<span class="tag tag-cat">${escapeHTML(NEWS_CATEGORIES[item.category])}</span>${sourceTag}`;
}

function newsCardHTML(item, featured) {
  const colClass = featured ? "col-12" : "col-md-6 col-lg-4";
  return `
    <div class="${colClass} reveal">
      <article class="card news-card${featured ? " is-featured" : ""}">
        <div class="card-img-wrap">
          <img src="${item.image}" alt="" loading="lazy" width="900" height="560">
        </div>
        <div class="card-body">
          <div class="news-meta">${newsTags(item)}</div>
          <h3 class="card-title">${escapeHTML(item.title)}</h3>
          <p class="card-text">${escapeHTML(item.summary)}</p>
          <div class="card-foot">
            <time datetime="${item.date}">${formatDate(item.date)}</time>
            <button type="button" class="read-more" data-news-id="${item.id}">
              Ler notícia<span class="visually-hidden">: ${escapeHTML(item.title)}</span>
            </button>
          </div>
        </div>
      </article>
    </div>`;
}

function renderNews() {
  const grid = document.getElementById("newsGrid");
  const count = document.getElementById("newsCount");
  const items = getFilteredNews();

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="col-12">
        <div class="empty-state">
          <h3>Nenhuma notícia encontrada</h3>
          <p>Tente outro termo de pesquisa ou volte para todas as categorias.</p>
          <button type="button" class="btn btn-outline-ink" id="newsReset">Limpar filtros</button>
        </div>
      </div>`;
    count.textContent = "0 notícias";
    document.getElementById("newsReset").addEventListener("click", resetNewsFilters);
    return;
  }

  const showFeatured = newsState.category === "todas" && !newsState.query.trim();
  grid.innerHTML = items.map((item, index) => newsCardHTML(item, showFeatured && index === 0)).join("");
  count.textContent = `${items.length} ${items.length === 1 ? "notícia" : "notícias"}`;

  observeReveal(grid.querySelectorAll(".reveal"));
  watchBrokenImages(grid);
}

function resetNewsFilters() {
  newsState.category = "todas";
  newsState.query = "";
  document.getElementById("newsSearch").value = "";
  const container = document.getElementById("newsFilters");
  setActiveFilter(container, container.querySelector('[data-filter="todas"]'));
  renderNews();
}

function openNewsModal(id) {
  const item = NEWS.find((n) => n.id === id);
  if (!item) return;

  const img = document.getElementById("newsModalImg");
  img.src = item.image.replace("w=900", "w=1400");
  img.alt = "";
  img.classList.remove("is-broken");

  document.getElementById("newsModalMeta").innerHTML =
    `${newsTags(item)}<time datetime="${item.date}">${formatDate(item.date)}</time>`;
  document.getElementById("newsModalTitle").textContent = item.title;
  document.getElementById("newsModalBody").innerHTML =
    item.body.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join("");

  newsModal.show();
}

function initNews() {
  newsModal = new bootstrap.Modal(document.getElementById("newsModal"));

  renderNewsFilters();
  renderNews();

  const search = document.getElementById("newsSearch");
  search.addEventListener("input", debounce(() => {
    newsState.query = search.value;
    renderNews();
  }, 200));

  document.getElementById("newsGrid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-news-id]");
    if (button) openNewsModal(button.dataset.newsId);
  });

  watchBrokenImages(document.getElementById("newsModal"));
}
