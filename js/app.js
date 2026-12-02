(function initJKPortfolio() {
  const data = window.JK_PORTFOLIO_DATA;
  if (!data) return;

  const state = {
    activeCategory: "all",
    lastFocused: null,
    activeProject: null,
    activeGalleryIndex: 0,
    featuredMode: "photo"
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

  function triggerImageTransition(img) {
    if (!img) return;
    img.classList.remove("is-switching");
    void img.offsetWidth;
    img.classList.add("is-switching");
  }

  /* ---------- SECTOR FILTER TABS ---------- */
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
      btn.className = `filter-tab${state.activeCategory === cat.id ? " active" : ""}`;
      btn.setAttribute("aria-selected", String(state.activeCategory === cat.id));
      btn.textContent = `${cat.label} (${count})`;
      btn.addEventListener("click", () => {
        if (state.activeCategory === cat.id) return;
        state.activeCategory = cat.id;
        renderFilters();
        renderProjects(true);
      });
      wrap.appendChild(btn);
    });
  }

  /* ---------- ASYMMETRICAL EDITORIAL PROJECT SHOWCASE ---------- */
  function getLayoutVariant(index, total) {
    if (total === 1) return "is-lead";
    if (index === 0) return "is-lead";
    if (index === 1) return "is-wide";
    if (index === 2) return "is-compact";
    return "is-full";
  }

  function renderProjects(animate = false) {
    const grid = document.getElementById("projects-grid");
    if (!grid) return;

    const filtered = data.projects.filter(
      (p) => state.activeCategory === "all" || p.category === state.activeCategory
    );

    grid.innerHTML = "";
    if (animate) {
      grid.classList.remove("is-updating");
      void grid.offsetWidth;
      grid.classList.add("is-updating");
    }

    filtered.forEach((proj, idx) => {
      const entry = document.createElement("article");
      const variant = getLayoutVariant(idx, filtered.length);
      entry.className = `project-entry ${variant}`;

      entry.innerHTML = `
        <div class="project-visual" role="button" tabindex="0" aria-label="View ${proj.title} project">
          <img src="${proj.heroPhoto}" alt="${proj.title}, ${proj.location} interior executed by JK Interiors" loading="lazy" />
        </div>
        <div class="project-content">
          <div class="project-kicker">${proj.number} · ${proj.categoryLabel} · ${proj.location}</div>
          <h3 class="project-title">
            <button type="button" class="project-title-btn">${proj.title}</button>
          </h3>
          <p class="project-summary">${proj.summary}</p>
          <div class="project-actions">
            <button type="button" class="link-underlined project-view-btn">
              View project →
            </button>
          </div>
        </div>
      `;

      const visual = entry.querySelector(".project-visual");
      const titleBtn = entry.querySelector(".project-title-btn");
      const viewBtn = entry.querySelector(".project-view-btn");

      visual.addEventListener("click", () => openProjectModal(proj, 0, visual));
      visual.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openProjectModal(proj, 0, visual);
        }
      });
      titleBtn.addEventListener("click", () => openProjectModal(proj, 0, titleBtn));
      viewBtn.addEventListener("click", () => openProjectModal(proj, 0, viewBtn));

      grid.appendChild(entry);
    });
  }

  /* ---------- FEATURED CASE STUDY SWITCH (FINISHED SPACE / FLOOR PLAN) ---------- */
  function initFeaturedCaseStudy() {
    const btnPhoto = document.getElementById("case-btn-photo");
    const btnPlan = document.getElementById("case-btn-plan");
    const enlargeBtn = document.getElementById("case-enlarge-btn");
    const stageTrigger = document.getElementById("case-stage-trigger");
    const stageImg = document.getElementById("case-stage-img");
    const captionTitle = document.getElementById("case-caption-title");
    const captionSub = document.getElementById("case-caption-sub");
    const openAllBtn = document.getElementById("featured-open-modal");

    const views = {
      photo: {
        src: "assets/projects/presidency-uni-staffcabin-photo.jpg",
        alt: "Presidency University 4,200 sft Staff Cabin Wing frosted glass corridor",
        title: "Executed Corridor · 4,200 sft Staff Cabin Wing",
        sub: "Frosted toughened glass & full-height laminate joinery",
        isCad: false,
        galleryIndex: 5
      },
      plan: {
        src: "assets/projects/presidency-uni-staffcabin-cad.jpg",
        alt: "AutoCAD floor plan for Presidency University 4,200 sft Staff Cabin Wing for 25+ professors",
        title: "AutoCAD Layout · 25+ Professor Cabins",
        sub: "Single-floor zoning & circulation plan (4,200 sft)",
        isCad: true,
        galleryIndex: 6
      }
    };

    function setFeaturedMode(mode) {
      if (!views[mode] || state.featuredMode === mode) return;
      state.featuredMode = mode;
      const v = views[mode];

      btnPhoto?.classList.toggle("active", mode === "photo");
      btnPhoto?.setAttribute("aria-pressed", String(mode === "photo"));
      btnPlan?.classList.toggle("active", mode === "plan");
      btnPlan?.setAttribute("aria-pressed", String(mode === "plan"));

      if (stageImg) {
        stageImg.src = v.src;
        stageImg.alt = v.alt;
        stageImg.classList.toggle("is-cad", v.isCad);
        triggerImageTransition(stageImg);
      }
      if (captionTitle) captionTitle.textContent = v.title;
      if (captionSub) captionSub.textContent = v.sub;
    }

    btnPhoto?.addEventListener("click", () => setFeaturedMode("photo"));
    btnPlan?.addEventListener("click", () => setFeaturedMode("plan"));

    const openFeaturedAtCurrent = (triggerEl) => {
      const proj = data.projects[0];
      if (!proj) return;
      const idx = views[state.featuredMode]?.galleryIndex ?? 0;
      openProjectModal(proj, idx, triggerEl);
    };

    enlargeBtn?.addEventListener("click", () => openFeaturedAtCurrent(enlargeBtn));
    stageTrigger?.addEventListener("click", () => openFeaturedAtCurrent(stageTrigger));
    stageTrigger?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openFeaturedAtCurrent(stageTrigger);
      }
    });
    openAllBtn?.addEventListener("click", () => openProjectModal(data.projects[0], 0, openAllBtn));
  }

  /* ---------- TECHNICAL DRAWINGS, EDUCATION & CREDIBILITY ---------- */
  function renderBlueprints() {
    const grid = document.getElementById("blueprints-grid");
    if (!grid) return;
    grid.innerHTML = data.blueprints
      .map(
        (b) => `
      <article class="drawing-item">
        <div class="drawing-frame">
          <img src="${b.src}" alt="${b.title}" loading="lazy" />
        </div>
        <h3 class="drawing-title">${b.title}</h3>
        <div class="drawing-meta">${b.meta}</div>
        <p class="drawing-caption">${b.caption}</p>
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

  function renderCredibilityRoster() {
    const list = document.getElementById("credibility-roster");
    if (!list) return;
    list.innerHTML = data.projects
      .map(
        (p) => `
      <li>
        <div>
          <span class="roster-name">${p.title}</span>
          <span class="roster-loc">${p.location} · ${p.categoryLabel}</span>
        </div>
        <span class="roster-scale">${p.area} · ${p.duration}</span>
      </li>
    `
      )
      .join("");
  }

  /* ---------- PROJECT CASE STUDY MODAL ---------- */
  const modal = document.getElementById("project-modal");

  function selectGalleryIndex(index, animate = true) {
    const proj = state.activeProject;
    if (!proj || !proj.gallery[index]) return;
    state.activeGalleryIndex = index;
    const item = proj.gallery[index];

    const img = document.getElementById("modal-main-img");
    const typeEl = document.getElementById("modal-img-type");
    const labelEl = document.getElementById("modal-img-label");

    if (img) {
      img.src = item.src;
      img.alt = item.label;
      img.style.backgroundColor = item.type.includes("AutoCAD") ? "#ffffff" : "#191917";
      if (animate) triggerImageTransition(img);
    }
    if (typeEl) typeEl.textContent = item.type;
    if (labelEl) labelEl.textContent = item.label;

    const thumbsEl = document.getElementById("modal-thumbs");
    thumbsEl?.querySelectorAll(".thumb-btn").forEach((btn, i) => {
      btn.classList.toggle("active", i === index);
      btn.setAttribute("aria-current", i === index ? "true" : "false");
    });
  }

  function openProjectModal(proj, initialIndex = 0, triggerEl = null) {
    if (!modal || !proj) return;
    state.lastFocused = triggerEl || document.activeElement;
    state.activeProject = proj;
    const safeIdx = proj.gallery[initialIndex] ? initialIndex : 0;
    state.activeGalleryIndex = safeIdx;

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
      btn.className = `thumb-btn${idx === safeIdx ? " active" : ""}`;
      btn.setAttribute("aria-label", item.label);
      btn.setAttribute("aria-current", idx === safeIdx ? "true" : "false");
      btn.innerHTML = `<img src="${item.src}" alt="${item.label}" loading="lazy" />`;
      btn.addEventListener("click", () => selectGalleryIndex(idx, true));
      thumbsEl.appendChild(btn);
    });

    selectGalleryIndex(safeIdx, false);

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
      state.activeProject = null;
      if (state.lastFocused && typeof state.lastFocused.focus === "function") {
        state.lastFocused.focus();
      }
      state.lastFocused = null;
    }, 220);
  }

  /* ---------- INQUIRY FORM & INTERACTIONS ---------- */
  function buildInquiryText() {
    const name = document.getElementById("inq-name")?.value.trim() || "Not specified";
    const org = document.getElementById("inq-org")?.value.trim() || "Not specified";
    const contact = document.getElementById("inq-contact")?.value.trim() || "Not specified";
    const location = document.getElementById("inq-location")?.value.trim() || "Bengaluru";
    const type = document.getElementById("inq-type")?.value || "Interior Project";
    const notes = document.getElementById("inq-notes")?.value.trim() || "Site visit & AutoCAD consultation";
    const area = document.getElementById("inq-area")?.value.trim();
    const timeline = document.getElementById("inq-timeline")?.value;

    let text =
      `Hello Jagdish (JK Interiors),\n\n` +
      `Name: ${name}\n` +
      `Organisation: ${org}\n` +
      `Contact: ${contact}\n` +
      `Project Type: ${type}\n` +
      `Location: ${location}\n`;

    if (area) text += `Approximate Area / Scale: ${area}\n`;
    if (timeline) text += `Target Timeline: ${timeline}\n`;
    text += `Requirements: ${notes}\n`;

    return text;
  }

  function initInteractions() {
    const heroCaseBtn = document.getElementById("hero-open-case");
    const heroPlateTrigger = document.getElementById("hero-plate-trigger");

    heroCaseBtn?.addEventListener("click", () => {
      if (data.projects[0]) openProjectModal(data.projects[0], 0, heroCaseBtn);
    });
    heroPlateTrigger?.addEventListener("click", () => {
      if (data.projects[0]) openProjectModal(data.projects[0], 0, heroPlateTrigger);
    });
    heroPlateTrigger?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (data.projects[0]) openProjectModal(data.projects[0], 0, heroPlateTrigger);
      }
    });

    document.getElementById("close-project-modal")?.addEventListener("click", closeProjectModal);
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) closeProjectModal();
    });
    document.addEventListener("keydown", (e) => {
      if (modal && !modal.hidden) {
        if (e.key === "Escape") closeProjectModal();
        if (e.key === "ArrowRight" && state.activeProject) {
          const next = (state.activeGalleryIndex + 1) % state.activeProject.gallery.length;
          selectGalleryIndex(next, true);
        }
        if (e.key === "ArrowLeft" && state.activeProject) {
          const len = state.activeProject.gallery.length;
          const prev = (state.activeGalleryIndex - 1 + len) % len;
          selectGalleryIndex(prev, true);
        }
      }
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
        .then(() => showToast("Project inquiry copied"))
        .catch(() => showToast("Copy failed"));
    });

    document.getElementById("inquiry-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("inq-name")?.value.trim();
      const contact = document.getElementById("inq-contact")?.value.trim();
      const status = document.getElementById("form-status");

      if (!name || !contact) {
        if (status) {
          status.textContent = "Please enter your name and phone or email so we can reach you.";
        }
        (!name ? document.getElementById("inq-name") : document.getElementById("inq-contact"))?.focus();
        return;
      }

      if (status) {
        status.textContent = "Opening your email client with the project inquiry…";
      }
      const body = encodeURIComponent(buildInquiryText());
      const subject = encodeURIComponent(`Interior Project Inquiry — ${name}`);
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

  renderFilters();
  renderProjects(false);
  initFeaturedCaseStudy();
  renderBlueprints();
  renderEducation();
  renderCredibilityRoster();
  initInteractions();
})();
