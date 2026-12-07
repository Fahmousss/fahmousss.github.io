"use strict";

document.addEventListener("DOMContentLoaded", async () => {
  const data = await loadPortfolioData();
  if (data) {
    hydrateGlobal(data);
    hydrateHome(data);
    hydrateAbout(data);
    hydrateProjects(data);
    hydrateSkills(data);
    hydrateContact(data);
  }

  initAutoCopyright();
  initNewsTicker();
  initHomeProjectPreview();
  initAboutTabs();
  initProjectHighlights();
  initProjectLightbox();
  initSkillFilters();
});

/* ==========================================================================
   Data Loader (fetches data/portfolio.json; falls back gracefully on file://)
   ========================================================================== */

async function loadPortfolioData() {
  if (window.location.protocol === "file:") {
    return null;
  }
  try {
    const res = await fetch("data/portfolio.json", { cache: "no-store" });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function setText(selector, value) {
  if (value == null) return;
  document.querySelectorAll(selector).forEach((el) => {
    el.textContent = value;
  });
}

function setImage(selector, src, alt, width, height) {
  document.querySelectorAll(selector).forEach((img) => {
    if (src) img.src = src;
    if (alt != null) img.alt = alt;
    if (width) img.width = width;
    if (height) img.height = height;
  });
}

function resolveTemplateHref(href, data) {
  if (!href) return "#";
  if (href === "{{contact.github}}") return data.contact?.github || "#";
  if (href === "{{contact.linkedin}}") return data.contact?.linkedin || "#";
  if (href === "{{contact.email}}") return `mailto:${data.contact?.email || ""}`;
  return href;
}

/* ==========================================================================
   Safe DOM Hydration from data/portfolio.json
   ========================================================================== */

function hydrateGlobal(data) {
  const { contact, profile } = data;
  if (contact?.email) {
    document.querySelectorAll("[data-contact-email]").forEach((a) => {
      a.setAttribute("href", `mailto:${contact.email}`);
      if (a.hasAttribute("data-email-text")) {
        a.textContent = contact.email;
      }
    });
  }
  if (contact?.github) {
    document.querySelectorAll("[data-contact-github]").forEach((a) => {
      a.setAttribute("href", contact.github);
    });
  }
  if (contact?.linkedin) {
    document.querySelectorAll("[data-contact-linkedin]").forEach((a) => {
      a.setAttribute("href", contact.linkedin);
    });
  }
  if (profile?.copyrightHolder) {
    setText("[data-copyright-holder]", profile.copyrightHolder);
  }
}

function hydrateHome(data) {
  const { profile, latestUpdates, projects } = data;

  if (profile) {
    if (profile.heroPortrait) {
      setImage(
        "[data-home-portrait]",
        profile.heroPortrait.src,
        profile.heroPortrait.alt,
        profile.heroPortrait.width,
        profile.heroPortrait.height
      );
    }
    if (profile.heroQuote) {
      setText("[data-home-quote]", `\u201C${profile.heroQuote}\u201D`);
    }
    if (profile.name) {
      setText("[data-home-name]", `\u2014 ${profile.name}`);
    }
    if (profile.role) {
      setText("[data-home-role]", profile.role);
    }
  }

  const updatesHost = document.querySelector('[data-render="latest-updates"]');
  if (updatesHost && Array.isArray(latestUpdates) && latestUpdates.length) {
    updatesHost.replaceChildren();
    latestUpdates.forEach((item, idx) => {
      const span = document.createElement("span");
      span.className = "news-bar__item";
      if (idx > 0) span.hidden = true;
      span.append(document.createTextNode(item.text || ""));
      if (item.linkText && item.href) {
        const a = document.createElement("a");
        a.href = resolveTemplateHref(item.href, data);
        a.textContent = item.linkText;
        span.append(a);
      }
      updatesHost.append(span);
    });
  }

  const projectsHost = document.querySelector('[data-render="home-projects"]');
  if (projectsHost && Array.isArray(projects) && projects.length) {
    projectsHost.replaceChildren();
    projects.slice(0, 4).forEach((proj, idx) => {
      const a = document.createElement("a");
      a.href = `projects.html#${proj.id}`;
      a.className = "promo-card";
      if (idx === 0) a.setAttribute("aria-current", "true");
      a.setAttribute("data-project-select", "");
      a.setAttribute("data-title", proj.name);
      a.setAttribute("data-icon", proj.icon);
      a.setAttribute("data-alt", proj.alt || proj.name);
      a.setAttribute("data-desc", proj.homeDesc || proj.highlightDesc || "");

      const img = document.createElement("img");
      img.src = proj.icon;
      img.alt = proj.alt || proj.name;
      img.className = "thumb-img thumb-img--card";
      img.width = 52;
      img.height = 52;

      const h2 = document.createElement("h2");
      h2.className = "promo-card__title";
      h2.textContent = proj.name;

      a.append(img, h2);
      projectsHost.append(a);
    });

    const first = projects[0];
    const preview = document.querySelector("[data-project-preview]");
    if (preview && first) {
      const iconEl = preview.querySelector("[data-preview-icon]");
      const titleEl = preview.querySelector("[data-preview-title]");
      const descEl = preview.querySelector("[data-preview-desc]");
      const linkEl = preview.querySelector("[data-preview-link]");
      if (iconEl) {
        iconEl.src = first.icon;
        iconEl.alt = first.alt || first.name;
      }
      if (titleEl) titleEl.textContent = first.name;
      if (descEl) descEl.textContent = first.homeDesc || first.highlightDesc || "";
      if (linkEl) linkEl.setAttribute("href", `projects.html#${first.id}`);
    }
  }
}

function renderClientLogoList(host, clients, isBoxed) {
  if (!host || !Array.isArray(clients) || !clients.length) return;
  host.replaceChildren();
  clients.forEach((client) => {
    const li = document.createElement("li");
    li.className = "client-logo-item";
    const img = document.createElement("img");
    img.src = client.logo;
    img.alt = client.alt || `${client.name} logo`;
    img.className = "client-logo-img";
    img.width = isBoxed ? Math.min(client.width || 126, 126) : (client.width || 130);
    img.height = isBoxed ? Math.min(client.height || 48, 48) : (client.height || 50);
    li.append(img);
    host.append(li);
  });
}

function hydrateAbout(data) {
  const { profile, workExperience, education, about } = data;
  if (!document.body.classList.contains("theme-about")) return;

  if (profile) {
    setText("[data-about-years]", profile.experienceYears);
    if (profile.aboutPortrait) {
      setImage(
        "[data-about-portrait]",
        profile.aboutPortrait.src,
        profile.aboutPortrait.alt,
        profile.aboutPortrait.width,
        profile.aboutPortrait.height
      );
    }
    if (profile.cv) {
      document.querySelectorAll("[data-cv-link]").forEach((a) => {
        a.setAttribute("href", profile.cv.href);
      });
      setImage("[data-cv-badge]", profile.cv.badge, profile.cv.alt);
    }
  }

  if (workExperience?.current) {
    const cur = workExperience.current;
    setImage("[data-current-logo]", cur.logo, cur.logoAlt);
    setText("[data-current-company]", cur.company);
    setText("[data-current-role]", cur.role);

    const summaryEl = document.querySelector("[data-work-summary]");
    if (summaryEl) {
      summaryEl.replaceChildren();
      summaryEl.append(document.createTextNode("Currently working as a "));
      const s1 = document.createElement("strong");
      s1.textContent = cur.role;
      summaryEl.append(s1, document.createTextNode(" at "));
      const s2 = document.createElement("strong");
      s2.textContent = cur.company;
      summaryEl.append(s2, document.createTextNode(`, ${cur.summary}`));
    }

    const stackEl = document.querySelector("[data-work-stack]");
    if (stackEl && cur.productionStack) {
      stackEl.replaceChildren();
      const s = document.createElement("strong");
      s.textContent = "Core Production Stack:";
      stackEl.append(s, document.createTextNode(` ${cur.productionStack}`));
    }
  }

  if (Array.isArray(workExperience?.clients) && workExperience.clients.length) {
    const clients = workExperience.clients;
    const clientsTextEl = document.querySelector("[data-work-clients-text]");
    if (clientsTextEl) {
      clientsTextEl.replaceChildren();
      const label = document.createElement("strong");
      label.textContent = "Enterprise & Manufacturing Clients:";
      clientsTextEl.append(label, document.createTextNode(" Delivered project solutions for "));
      clients.forEach((c, idx) => {
        if (idx > 0) {
          clientsTextEl.append(document.createTextNode(idx === clients.length - 1 ? ", and " : ", "));
        }
        const strong = document.createElement("strong");
        strong.textContent = c.fullName || c.name;
        clientsTextEl.append(strong);
      });
      clientsTextEl.append(document.createTextNode("."));
    }

    const logoHost = document.querySelector('#panel-work [data-render="clients-list"]');
    renderClientLogoList(logoHost, clients, true);
  }

  if (education) {
    setImage("[data-edu-emblem]", education.emblem, education.emblemAlt);
    setText("[data-edu-school]", education.school);
    setText("[data-edu-degree]", education.degree);
    setText("[data-edu-year]", education.classYear);
    if (education.photo) {
      const photoEl = document.querySelector("[data-edu-photo]");
      if (photoEl) {
        photoEl.src = education.photo.src;
        photoEl.alt = education.photo.alt;
        if (education.photo.lightboxTitle) {
          photoEl.setAttribute("data-lightbox", education.photo.lightboxTitle);
        }
      }
      setText("[data-edu-caption]", education.photo.caption);
    }
  }

  if (about) {
    setText("[data-about-title]", about.title);
    setText("[data-about-subtitle]", about.subtitle);
    setText("[data-about-brand]", about.spotlightBrand);
    setText("[data-about-tagline]", about.spotlightTagline);
    setText("[data-sidebar-bg]", about.sidebarBackground);
    setText("[data-sidebar-approach]", about.sidebarApproach);

    const pointsHost = document.querySelector('[data-render="spotlight-points"]');
    if (pointsHost && Array.isArray(about.spotlightPoints)) {
      pointsHost.replaceChildren();
      about.spotlightPoints.forEach((pt) => {
        const li = document.createElement("li");
        li.textContent = pt;
        pointsHost.append(li);
      });
    }

    const cardsHost = document.querySelector('[data-render="about-cards"]');
    if (cardsHost && Array.isArray(about.cards) && about.cards.length) {
      cardsHost.replaceChildren();
      about.cards.forEach((card) => {
        const article = document.createElement("article");
        article.id = card.id;
        article.className = "guide-cell";

        const textWrap = document.createElement("div");
        textWrap.className = "guide-cell__text";
        const h2 = document.createElement("h2");
        h2.className = "guide-cell__title";
        h2.textContent = card.title;
        const p = document.createElement("p");
        p.className = "guide-cell__desc";
        p.textContent = card.desc;
        textWrap.append(h2, p);

        const img = document.createElement("img");
        img.src = card.icon;
        img.alt = card.alt || card.title;
        img.className = "thumb-img thumb-img--cell";
        img.width = 82;
        img.height = 64;

        article.append(textWrap, img);
        cardsHost.append(article);
      });
    }
  }
}

function hydrateProjects(data) {
  if (!document.body.classList.contains("theme-projects")) return;
  const { projects, workExperience } = data;

  if (Array.isArray(projects) && projects.length) {
    const subnavHost = document.querySelector('[data-render="projects-subnav"]');
    if (subnavHost) {
      subnavHost.replaceChildren();
      projects.forEach((proj) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = `#${proj.id}`;
        a.textContent = proj.name;
        li.append(a);
        subnavHost.append(li);
      });
      [
        { label: "Clients", href: "#clients" },
        { label: "Skills", href: "skills.html" },
        { label: "Contact", href: "contact.html" },
      ].forEach((navItem) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = navItem.href;
        a.textContent = navItem.label;
        li.append(a);
        subnavHost.append(li);
      });
    }

    const mainHost = document.querySelector('[data-render="projects-main"]');
    if (mainHost) {
      mainHost.replaceChildren();
      projects.forEach((proj) => {
        const section = document.createElement("section");
        section.id = proj.id;
        section.className = "project-section";

        const h2 = document.createElement("h2");
        h2.textContent = proj.name;
        section.append(h2);

        if (proj.screenshot) {
          const img = document.createElement("img");
          img.src = proj.screenshot.src;
          img.alt = proj.screenshot.alt || proj.name;
          img.setAttribute("data-lightbox", proj.name);
          section.append(img);
        }

        (proj.paragraphs || []).forEach((segments) => {
          const p = document.createElement("p");
          segments.forEach((seg) => {
            if (seg.linkText && seg.href) {
              const a = document.createElement("a");
              a.href = resolveTemplateHref(seg.href, data);
              a.textContent = seg.linkText;
              p.append(a);
            } else if (seg.text) {
              p.append(document.createTextNode(seg.text));
            }
          });
          section.append(p);
        });

        mainHost.append(section);
      });
    }

    const highlightsHost = document.querySelector('[data-render="project-highlights"]');
    if (highlightsHost) {
      highlightsHost.replaceChildren();
      projects.forEach((proj) => {
        const item = document.createElement("div");
        item.className = "square-item";

        const img = document.createElement("img");
        img.src = proj.icon;
        img.alt = `${proj.name} thumbnail`;
        img.className = "thumb-img thumb-img--thumb";
        img.width = 48;
        img.height = 48;

        const info = document.createElement("div");
        const a = document.createElement("a");
        a.href = `#${proj.id}`;
        a.className = "square-item__title";
        a.textContent = proj.name;

        const p = document.createElement("p");
        p.textContent = proj.highlightDesc || proj.homeDesc || "";

        info.append(a, p);
        item.append(img, info);
        highlightsHost.append(item);
      });
    }
  }

  const clientsHost = document.querySelector('#clients [data-render="clients-list"]');
  renderClientLogoList(clientsHost, workExperience?.clients, false);
}

function hydrateSkills(data) {
  if (!document.body.classList.contains("theme-skills")) return;
  const { skills } = data;
  if (!skills) return;

  setText("[data-skills-sidebar-focus]", skills.sidebarFocus);
  setText("[data-skills-title-prefix]", skills.titlePrefix);
  setText("[data-skills-title-suffix]", skills.titleSuffix);
  setText("[data-skills-lead]", skills.lead);
  setText("[data-skills-desc]", skills.desc);

  const calloutEl = document.querySelector("[data-skills-callout]");
  if (calloutEl && skills.calloutText) {
    calloutEl.replaceChildren();
    calloutEl.append(document.createTextNode(skills.calloutText));
    if (skills.calloutLinkText && skills.calloutLinkHref) {
      const a = document.createElement("a");
      a.href = skills.calloutLinkHref;
      a.textContent = skills.calloutLinkText;
      calloutEl.append(a);
    }
  }

  const workflowHost = document.querySelector('[data-render="skills-workflow"]');
  if (workflowHost && Array.isArray(skills.workflow) && skills.workflow.length) {
    workflowHost.replaceChildren();
    skills.workflow.forEach((step, idx) => {
      if (idx > 0) {
        const arrow = document.createElement("img");
        arrow.src = "images/icon-workflow-arrow.png";
        arrow.alt = "";
        arrow.setAttribute("aria-hidden", "true");
        arrow.className = "process-arrow";
        arrow.width = 22;
        arrow.height = 16;
        workflowHost.append(arrow);
      }

      const wrap = document.createElement("div");
      wrap.className = "process-step";

      const img = document.createElement("img");
      img.src = step.icon;
      img.alt = step.alt || step.label;
      img.className = "thumb-img thumb-img--step";
      img.width = 110;
      img.height = 70;

      const label = document.createElement("span");
      label.className = "process-step__label";
      label.textContent = step.label;

      wrap.append(img, label);
      workflowHost.append(wrap);
    });
  }

  const filtersHost = document.querySelector('[data-render="skills-filters"]');
  if (filtersHost && Array.isArray(skills.categories) && skills.categories.length) {
    filtersHost.replaceChildren();
    skills.categories.forEach((cat, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = idx === 0 ? "skill-filter-btn is-active" : "skill-filter-btn";
      btn.setAttribute("data-filter", cat.id);
      btn.setAttribute("aria-pressed", idx === 0 ? "true" : "false");
      btn.textContent = cat.label;
      filtersHost.append(btn);
    });
  }

  if (Array.isArray(skills.items) && skills.items.length) {
    const commaHost = document.querySelector('[data-render="skills-comma-list"]');
    if (commaHost) {
      commaHost.textContent = `${skills.items.map((s) => s.name).join(", ")}.`;
    }

    const galleryHost = document.querySelector('[data-render="skills-gallery"]');
    if (galleryHost) {
      galleryHost.replaceChildren();
      skills.items.forEach((item) => {
        const li = document.createElement("li");
        li.className = "frame-toolbar__item";
        li.setAttribute("data-category", item.category);

        const img = document.createElement("img");
        img.src = item.icon;
        img.alt = item.alt || `${item.name} isometric icon`;
        img.className = "frame-toolbar__icon";
        img.width = 48;
        img.height = 48;

        const span = document.createElement("span");
        span.className = "frame-toolbar__label";
        span.textContent = item.name;

        li.append(img, span);
        galleryHost.append(li);
      });
    }
  }
}

function hydrateContact(data) {
  if (!document.body.classList.contains("theme-contact")) return;
  const { contact } = data;
  if (!contact) return;

  setText("[data-contact-heading]", contact.heading);
  setText("[data-contact-desc]", contact.description);
}

/* ==========================================================================
   Interactive Modules (Progressive Enhancement)
   ========================================================================== */

/* 1. Auto Copyright Year (Global) */
function initAutoCopyright() {
  const year = String(new Date().getFullYear());
  document.querySelectorAll(".js-year").forEach((el) => {
    el.textContent = year;
  });
}

/* 2. Rotating Latest Update News Ticker (index.html) */
function initNewsTicker() {
  const bar = document.querySelector("#update.news-bar");
  if (!bar) return;

  const items = Array.from(bar.querySelectorAll(".news-bar__item"));
  if (items.length < 2) return;

  const prevBtn = bar.querySelector("[data-ticker-prev]");
  const nextBtn = bar.querySelector("[data-ticker-next]");
  const controls = bar.querySelector(".news-bar__controls");
  if (controls) controls.hidden = false;

  let index = 0;
  let timerId = null;

  function show(nextIndex) {
    index = (nextIndex + items.length) % items.length;
    items.forEach((item, i) => {
      item.hidden = i !== index;
    });
  }

  function start() {
    stop();
    timerId = window.setInterval(() => show(index + 1), 5500);
  }

  function stop() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      show(index - 1);
      start();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      show(index + 1);
      start();
    });
  }

  bar.addEventListener("mouseenter", stop);
  bar.addEventListener("mouseleave", start);
  bar.addEventListener("focusin", stop);
  bar.addEventListener("focusout", start);

  show(0);
  start();
}

/* 2b. Interactive Selected Project Preview (index.html) */
function initHomeProjectPreview() {
  const cards = Array.from(document.querySelectorAll("[data-project-select]"));
  const preview = document.querySelector("[data-project-preview]");
  if (!cards.length || !preview) return;

  const iconEl = preview.querySelector("[data-preview-icon]");
  const titleEl = preview.querySelector("[data-preview-title]");
  const descEl = preview.querySelector("[data-preview-desc]");
  const linkEl = preview.querySelector("[data-preview-link]");

  function selectCard(card) {
    cards.forEach((c) => {
      if (c === card) {
        c.setAttribute("aria-current", "true");
      } else {
        c.removeAttribute("aria-current");
      }
    });

    if (iconEl) {
      iconEl.src = card.getAttribute("data-icon") || "";
      iconEl.alt = card.getAttribute("data-alt") || "";
    }
    if (titleEl) {
      titleEl.textContent = card.getAttribute("data-title") || "";
    }
    if (descEl) {
      descEl.textContent = card.getAttribute("data-desc") || "";
    }
    if (linkEl) {
      linkEl.setAttribute("href", card.getAttribute("href") || "projects.html");
    }
  }

  cards.forEach((card) => {
    card.addEventListener("click", (e) => {
      e.preventDefault();
      selectCard(card);
    });
  });
}

/* 3. Mini Folder-Tab Switcher (about.html) */
function initAboutTabs() {
  const tabList = document.querySelector("[data-about-tabs]");
  if (!tabList) return;

  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
  const panels = tabs
    .map((tab) => document.getElementById(tab.getAttribute("aria-controls")))
    .filter(Boolean);

  if (tabs.length < 2 || panels.length !== tabs.length) return;

  function activate(targetTab) {
    tabs.forEach((tab, i) => {
      const selected = tab === targetTab;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => activate(tab));
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        const next = tabs[(i + 1) % tabs.length];
        activate(next);
        next.focus();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const prev = tabs[(i - 1 + tabs.length) % tabs.length];
        activate(prev);
        prev.focus();
      }
    });
  });
}

/* 4. Project Highlight Flash on Sidebar Click (projects.html) */
function initProjectHighlights() {
  const sections = document.querySelectorAll(".project-section[id]");
  if (!sections.length) return;

  function flashSection(id) {
    const target = document.getElementById(id);
    if (!target || !target.classList.contains("project-section")) return;
    target.classList.remove("is-highlighted");
    void target.offsetWidth;
    target.classList.add("is-highlighted");
    window.setTimeout(() => target.classList.remove("is-highlighted"), 1400);
  }

  document.querySelectorAll('.square-item__title[href^="#"], .sub-nav a[href^="#project-"]').forEach((link) => {
    link.addEventListener("click", () => {
      const id = link.getAttribute("href").slice(1);
      window.setTimeout(() => flashSection(id), 80);
    });
  });

  if (window.location.hash && window.location.hash.startsWith("#project-")) {
    flashSection(window.location.hash.slice(1));
  }
}

/* 5. Classic Mac OS X Lightbox for Zoomable Photos & Screenshots */
function initProjectLightbox() {
  const images = document.querySelectorAll("img[data-lightbox]");
  if (!images.length) return;

  const backdrop = document.createElement("div");
  backdrop.className = "lightbox-backdrop";
  backdrop.hidden = true;
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.setAttribute("aria-label", "Image preview");
  backdrop.innerHTML =
    '<div class="lightbox-window">' +
    '  <div class="lightbox-bar">' +
    '    <span class="lightbox-title"></span>' +
    '    <button type="button" class="lightbox-close" aria-label="Close preview">Close</button>' +
    '  </div>' +
    '  <div class="lightbox-body"><img class="lightbox-img" src="" alt=""></div>' +
    '</div>';
  document.body.appendChild(backdrop);

  const titleEl = backdrop.querySelector(".lightbox-title");
  const imgEl = backdrop.querySelector(".lightbox-img");
  const closeBtn = backdrop.querySelector(".lightbox-close");
  let lastTrigger = null;

  function close() {
    backdrop.hidden = true;
    if (lastTrigger) lastTrigger.focus();
  }

  images.forEach((img) => {
    img.tabIndex = 0;
    img.classList.add("is-zoomable");
    const open = () => {
      lastTrigger = img;
      imgEl.src = img.currentSrc || img.src;
      imgEl.alt = img.alt || "Preview";
      titleEl.textContent = img.getAttribute("data-lightbox") || img.alt || "Preview";
      backdrop.hidden = false;
      closeBtn.focus();
    };
    img.addEventListener("click", open);
    img.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });

  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !backdrop.hidden) close();
  });
}

/* 6. Skills Category Filter Next to "Technical Stack" (skills.html) */
function initSkillFilters() {
  const filterGroup = document.querySelector("[data-skill-filters]");
  const gallery = document.querySelector("#icon-gallery .frame-toolbar");
  if (!filterGroup || !gallery) return;

  const buttons = Array.from(filterGroup.querySelectorAll("[data-filter]"));
  const items = Array.from(gallery.querySelectorAll(".frame-toolbar__item[data-category]"));
  if (!buttons.length || !items.length) return;

  filterGroup.hidden = false;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.getAttribute("data-filter");
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });

      items.forEach((item) => {
        const match = category === "all" || item.getAttribute("data-category") === category;
        item.classList.toggle("is-hidden", !match);
      });
    });
  });
}
