(function initJKPortfolio() {
  const data = window.JK_PORTFOLIO_DATA;
  if (!data) return;

  const state = {
    activeCategory: "all",
    lastFocused: null
  };

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add("is-visible"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("is-visible");
      setTimeout(() => {
        el.hidden = true;
      }, 200);
    }, 2200);
  }

  /* ---------- HERO METRICS & FEATURED TOGGLE ---------- */
  function renderHeroMetrics() {
    const container = document.getElementById("hero-metrics");
    if (!container) return;
    container.innerHTML = data.metrics
      .map(
        (m) => `
      <div>
        <div class="metric-val">${m.value}</div>
        <div class="metric-lbl">${m.label}</div>
      </div>
    `
      )
      .join("");
  }

  function initHeroShowcase() {
    const first = data.projects[0];
    if (!first) return;
    const img = document.getElementById("hero-showcase-img");
    const btnPhoto = document.getElementById("hero-view-photo");
    const btnCad = document.getElementById("hero-view-cad");
    const btnCase = document.getElementById("hero-open-case");

    if (btnPhoto && btnCad && img) {
      btnPhoto.addEventListener("click", () => {
        img.src = first.heroPhoto;
        img.style.objectFit = "cover";
        img.style.background = "";
        btnPhoto.classList.add("active");
        btnPhoto.setAttribute("aria-pressed", "true");
        btnCad.classList.remove("active");
        btnCad.setAttribute("aria-pressed", "false");
      });

      btnCad.addEventListener("click", () => {
        img.src = first.heroCad;
        img.style.objectFit = "contain";
        img.style.background = "#ffffff";
        btnCad.classList.add("active");
        btnCad.setAttribute("aria-pressed", "true");
        btnPhoto.classList.remove("active");
        btnPhoto.setAttribute("aria-pressed", "false");
      });
    }

    btnCase?.addEventListener("click", () => openProjectModal(first));
  }

  /* ---------- PROJECTS FILTER & GRID ---------- */
  function renderFilters() {
    const wrap = document.getElementById("project-filters");
    if (!wrap) return;
    wrap.innerHTML = "";

    data.categories.forEach((cat) => {
      const count =
        cat.id === "all"
          ? data.projects.length
          : data.projects.filter((p) => p.category === cat.id).length;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "tab";
      btn.className = `filter-pill${state.activeCategory === cat.id ? " active" : ""}`;
      btn.setAttribute("aria-selected", String(state.activeCategory === cat.id));
      btn.textContent = `${cat.label} (${count})`;
      btn.addEventListener("click", () => {
        state.activeCategory = cat.id;
        renderFilters();
        renderProjects();
      });
      wrap.appendChild(btn);
    });
  }

  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    if (!grid) return;
    const filtered = data.projects.filter(
      (p) => state.activeCategory === "all" || p.category === state.activeCategory
    );

    grid.innerHTML = "";
    filtered.forEach((proj) => {
      const card = document.createElement("article");
      card.className = "project-card";

      const shortSpaces = proj.spaces.slice(0, 3).map((s) => s.split("—")[0].trim());

      card.innerHTML = `
        <div class="project-media">
          <img src="${proj.heroPhoto}" alt="${proj.title} interior" loading="lazy" />
          <span class="project-badge">${proj.number} · ${proj.duration}</span>
        </div>
        <div class="project-body">
          <h3 class="project-title">${proj.title}</h3>
          <div class="project-meta">${proj.location} · ${proj.area}</div>
          <p class="project-summary">${proj.summary}</p>
          <div class="project-spaces-preview">
            ${shortSpaces.map((s) => `<span class="space-chip">${s}</span>`).join("")}
          </div>
          <div class="project-foot">
            <span>${proj.gallery.length} photos &amp; CAD plans</span>
            <button type="button" class="text-action">Open Case Study →</button>
          </div>
        </div>
      `;

      card.querySelector(".text-action").addEventListener("click", () => openProjectModal(proj));
      card.querySelector(".project-media").addEventListener("click", () => openProjectModal(proj));
      card.querySelector(".project-media").style.cursor = "pointer";
      grid.appendChild(card);
    });
  }

  /* ---------- BLUEPRINTS & EDUCATION ---------- */
  function renderBlueprints() {
    const grid = document.getElementById("blueprints-grid");
    if (!grid) return;
    grid.innerHTML = data.blueprints
      .map(
        (b) => `
      <article class="blueprint-card">
        <div class="blueprint-img-wrap">
          <img src="${b.src}" alt="${b.title}" loading="lazy" />
        </div>
        <div class="blueprint-body">
          <h3>${b.title}</h3>
          <div class="blueprint-meta">${b.meta}</div>
          <p>${b.caption}</p>
        </div>
      </article>
    `
      )
      .join("");
  }

  function renderEducation() {
    const list = document.getElementById("edu-list");
    if (!list) return;
    list.innerHTML = data.brand.education
      .map(
        (e) => `
      <li>
        <span>${e.institution}</span>
        <span class="edu-year">${e.year}</span>
      </li>
    `
      )
      .join("");
  }

  /* ---------- PROJECT CASE STUDY MODAL ---------- */
  const modal = document.getElementById("project-modal");

  function setModalImage(item) {
    const img = document.getElementById("modal-main-img");
    const typeEl = document.getElementById("modal-img-type");
    const labelEl = document.getElementById("modal-img-label");
    if (img) {
      img.src = item.src;
      img.alt = item.label;
      img.style.backgroundColor = item.type.includes("AutoCAD") ? "#ffffff" : "#1f1712";
    }
    if (typeEl) typeEl.textContent = item.type;
    if (labelEl) labelEl.textContent = item.label;
  }

  function openProjectModal(proj) {
    if (!modal || !proj) return;
    state.lastFocused = document.activeElement;

    document.getElementById("modal-title").textContent = proj.title;
    document.getElementById("modal-meta").textContent =
      `${proj.number} · ${proj.location} · ${proj.duration} · ${proj.area}`;
    document.getElementById("modal-summary").textContent = proj.summary;
    document.getElementById("modal-address").textContent = `Site: ${proj.address}`;

    const spacesEl = document.getElementById("modal-spaces");
    spacesEl.innerHTML = proj.spaces.map((s) => `<li>${s}</li>`).join("");

    const thumbsEl = document.getElementById("modal-thumbs");
    thumbsEl.innerHTML = "";
    proj.gallery.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `thumb-btn${idx === 0 ? " active" : ""}`;
      btn.setAttribute("aria-label", item.label);
      btn.innerHTML = `<img src="${item.src}" alt="${item.label}" loading="lazy" />`;
      btn.addEventListener("click", () => {
        thumbsEl.querySelectorAll(".thumb-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        setModalImage(item);
      });
      thumbsEl.appendChild(btn);
    });

    if (proj.gallery[0]) setModalImage(proj.gallery[0]);

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => modal.classList.add("is-open"));
    document.getElementById("close-project-modal")?.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.classList.remove("is-open");
    setTimeout(() => {
      modal.hidden = true;
      document.body.style.overflow = "";
      state.lastFocused?.focus();
    }, 200);
  }

  /* ---------- INQUIRY BRIEF & INTERACTIONS ---------- */
  function buildInquiryText() {
    const type = document.getElementById("inq-type")?.value || "Interior Project";
    const area = document.getElementById("inq-area")?.value.trim() || "TBD";
    const timeline = document.getElementById("inq-timeline")?.value || "Flexible";
    const notes = document.getElementById("inq-notes")?.value.trim() || "Site visit & AutoCAD consultation";
    return `Hello Jagdish (JK Interiors),\n\nSpace Type: ${type}\nApprox. Area / Scale: ${area}\nTarget Timeline: ${timeline}\nNotes: ${notes}\n`;
  }

  function initInteractions() {
    document.getElementById("close-project-modal")?.addEventListener("click", closeProjectModal);
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) closeProjectModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeProjectModal();
    });

    document.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-copy");
        const lbl = btn.getAttribute("data-label") || "Value";
        navigator.clipboard
          .writeText(val)
          .then(() => showToast(`${lbl} copied`))
          .catch(() => showToast(val));
      });
    });

    document.getElementById("copy-brief-btn")?.addEventListener("click", () => {
      const txt = buildInquiryText();
      navigator.clipboard
        .writeText(txt)
        .then(() => showToast("Project brief copied"))
        .catch(() => showToast("Copy failed"));
    });

    document.getElementById("inquiry-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const body = encodeURIComponent(buildInquiryText());
      const subject = encodeURIComponent("Interior Project Inquiry — JK Interiors");
      window.location.href = `mailto:${data.brand.email}?subject=${subject}&body=${body}`;
    });

    const menuToggle = document.getElementById("menu-toggle");
    const mobileNav = document.getElementById("mobile-nav");
    if (menuToggle && mobileNav) {
      menuToggle.addEventListener("click", () => {
        const next = mobileNav.hidden;
        mobileNav.hidden = !next;
        menuToggle.setAttribute("aria-expanded", String(next));
      });
      mobileNav.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => {
          mobileNav.hidden = true;
          menuToggle.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  renderHeroMetrics();
  initHeroShowcase();
  renderFilters();
  renderProjects();
  renderBlueprints();
  renderEducation();
  initInteractions();
})();
