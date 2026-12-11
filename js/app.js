/* ==========================================================================
   Al Boshori Sohan (আল বশরী সোহান) — Bilingual Portfolio Application Engine
   Handles instant in-place BN/EN switching, page rendering, carousels,
   creed tabs, opinion spotlight/reel, field photo galleries, scroll timeline,
   lightbox zoom, and contact form.
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "sohan_portfolio_lang";
  let currentLang = getInitialLang();
  let activeCreedIndex = 0;
  let activeOpinionIndex = 0;
  let activeArchiveFilter = "all";
  let opinionAutoPlay = true;
  let opinionTimer = null;
  let chroniclesTimer = null;
  let chroniclesCleanup = null;
  let isInitialRender = true;
  let revealObserver = null;
  let counterObserver = null;
  let scrollRafId = null;
  let particleRafId = null;
  let particleCleanup = null;
  let cursorHaloBound = false;

  const prefersReducedMotion = () =>
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const hasFinePointer = () =>
    Boolean(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);

  const ICONS = {
    home: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/></svg>',
    about: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.6-3.8 5-6 8-6s6.4 2.2 8 6"/></svg>',
    silsila: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M6 8.5v7"/><path d="M12 6h9M12 12h9M12 18h9"/></svg>',
    campaign: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
    contact: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    facebook: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>',
    user: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
    pen: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    phone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    globe: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    arrowRight: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
    arrowLeft: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg>',
    arrowUp: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m6 11 6-6 6 6"/></svg>',
    ext: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>'
  };

  function getInitialLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "bn" || saved === "en") return saved;
    } catch (_) {
      /* ignore storage restrictions */
    }
    return "bn";
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {
      /* ignore */
    }
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\x22/g, "&quot;");
  }

  function getPageKey() {
    return document.body.getAttribute("data-page") || "home";
  }

  function setLangAttributes(lang) {
    document.documentElement.lang = lang;
    document.body.classList.toggle("lang-bn", lang === "bn");
    document.body.classList.toggle("lang-en", lang === "en");
    const page = getPageKey();
    const content = window.SITE_CONTENT[lang];
    if (content.pageTitles[page]) {
      document.title = content.pageTitles[page];
    }
  }

  /* ------------------------------------------------------------------------
     Shared Header, Mobile Dock & Footer
     ------------------------------------------------------------------------ */
  function renderHeader(c, page) {
    const header = document.getElementById("site-header");
    if (!header) return;

    const links = [
      { key: "about", label: c.nav.about, href: "about.html" },
      { key: "silsila", label: c.nav.silsila, href: "silsila.html" },
      { key: "campaign", label: c.nav.campaign, href: "campaign.html" },
      { key: "opinions", label: c.nav.opinions, href: page === "home" ? "#opinions" : "index.html#opinions" },
      { key: "contact", label: c.nav.contact, href: page === "home" ? "#contact" : "index.html#contact" }
    ];

    header.innerHTML = `
      <div class="wrap header-inner">
        <a href="index.html" class="brand-mark" aria-label="${esc(c.brand)}">
          <span>${esc(c.brand)}</span><span class="brand-dot" aria-hidden="true"></span>
        </a>
        <nav aria-label="Main navigation">
          <ul class="nav-links">
            ${links
              .map(
                (item) => `
              <li>
                <a href="${item.href}" class="${page === item.key ? "is-active" : ""}">${esc(item.label)}</a>
              </li>`
              )
              .join("")}
          </ul>
        </nav>
        <button type="button" class="lang-switch" id="lang-toggle-btn" aria-label="${esc(c.langSwitchAria)}">
          ${esc(c.langSwitchLabel)}
        </button>
      </div>
    `;

    const btn = document.getElementById("lang-toggle-btn");
    if (btn) {
      btn.addEventListener("click", () => {
        currentLang = currentLang === "bn" ? "en" : "bn";
        saveLang(currentLang);
        renderAll();
      });
    }
  }

  function renderMobileDock(c, page) {
    const dock = document.getElementById("mobile-dock");
    if (!dock) return;
    const items = [
      { key: "home", label: c.mobileNav.home, href: "index.html", icon: ICONS.home },
      { key: "about", label: c.mobileNav.about, href: "about.html", icon: ICONS.about },
      { key: "silsila", label: c.mobileNav.silsila, href: "silsila.html", icon: ICONS.silsila },
      { key: "campaign", label: c.mobileNav.campaign, href: "campaign.html", icon: ICONS.campaign },
      { key: "contact", label: c.mobileNav.contact, href: page === "home" ? "#contact" : "index.html#contact", icon: ICONS.contact }
    ];
    dock.innerHTML = items
      .map(
        (it) => `
      <a href="${it.href}" class="${page === it.key ? "is-active" : ""}">
        ${it.icon}
        <span>${esc(it.label)}</span>
      </a>`
      )
      .join("");
  }

  function renderFooter(c, page) {
    const footer = document.getElementById("site-footer");
    if (!footer) return;
    const { LINKS } = window.SITE_META;
    const contactHref = page === "home" ? "#contact" : "index.html#contact";
    const opinionsHref = page === "home" ? "#opinions" : "index.html#opinions";

    footer.innerHTML = `
      <div class="wrap">
        <div class="footer-top reveal-stagger">
          <div>
            <a href="index.html" class="brand-mark">
              <span>${esc(c.brand)}</span><span class="brand-dot" aria-hidden="true"></span>
            </a>
            <p class="footer-motto">${esc(c.motto)}</p>
            <p class="footer-bio">${esc(c.footer.roleSummary)}</p>
            <p class="footer-quote">“${esc(c.coverQuote)}”</p>
          </div>
          <div>
            <h3 class="footer-heading">${esc(c.footer.contentsTitle)}</h3>
            <ul class="footer-links">
              <li><a href="index.html">${esc(c.nav.home)}</a></li>
              <li><a href="about.html">${esc(c.nav.about)}</a></li>
              <li><a href="silsila.html">${esc(c.nav.silsila)}</a></li>
              <li><a href="campaign.html">${esc(c.nav.campaign)}</a></li>
              <li><a href="${opinionsHref}">${esc(c.nav.opinions)}</a></li>
              <li><a href="${contactHref}">${esc(c.nav.contact)}</a></li>
            </ul>
          </div>
          <div>
            <h3 class="footer-heading">${esc(c.footer.connectTitle)}</h3>
            <a class="footer-contact-line" href="mailto:${LINKS.email}">${LINKS.email}</a>
            <a class="footer-contact-line" href="${LINKS.phoneHref}">${LINKS.phoneDisplay}</a>
            <div class="footer-socials">
              <a class="footer-social-btn" href="${LINKS.voteForSohan}" target="_blank" rel="noopener noreferrer" aria-label="Vote for Sohan">${ICONS.campaign}</a>
              <a class="footer-social-btn" href="${LINKS.fbOfficial}" target="_blank" rel="noopener noreferrer" aria-label="Official Facebook Page">${ICONS.facebook}</a>
              <a class="footer-social-btn" href="${LINKS.fbPersonal}" target="_blank" rel="noopener noreferrer" aria-label="Personal Facebook Profile">${ICONS.user}</a>
              <a class="footer-social-btn" href="${LINKS.shatabdipatra}" target="_blank" rel="noopener noreferrer" aria-label="Shatabdipatra Writer Profile">${ICONS.pen}</a>
              <a class="footer-social-btn" href="${LINKS.phoneHref}" aria-label="Phone">${ICONS.phone}</a>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <span>${esc(c.footer.copyright)}</span>
          <a href="#top" class="back-top" id="back-to-top">
            <span>${esc(c.footer.backToTop)}</span>
            ${ICONS.arrowUp}
          </a>
        </div>
      </div>
    `;

    const backTop = document.getElementById("back-to-top");
    if (backTop) {
      backTop.addEventListener("click", (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  function renderFieldGalleryMarkup(items) {
    return `
      <div class="field-gallery reveal-stagger">
        ${items
          .map(
            (item) => `
          <figure class="field-card">
            <div class="field-card-media">
              <img
                src="${item.src}"
                alt="${esc(item.caption)}"
                style="object-position:${item.pos || "center center"}"
                data-lightbox-src="${item.src}"
                data-lightbox-cap="${esc(item.caption)}"
                loading="lazy"
              />
              ${item.tag ? `<span class="field-card-tag">${esc(item.tag)}</span>` : ""}
            </div>
            <figcaption>${esc(item.caption)}</figcaption>
          </figure>`
          )
          .join("")}
      </div>
    `;
  }

  function renderMottoMarquee(c, dark = false) {
    const items =
      currentLang === "bn"
        ? [
            c.motto,
            c.hero.ctaSecondary,
            "শিবগঞ্জ উপজেলা পরিষদ নির্বাচন",
            "জনগণই রাষ্ট্রের মূল শক্তি",
            "নবীন-প্রবীণের সমন্বিত নেতৃত্ব",
            "স্বচ্ছ ও জবাবদিহিমূলক রাজনীতি"
          ]
        : [
            c.motto,
            c.hero.ctaSecondary,
            "Shibganj Upazila Parishad Election",
            "People Are The True Strength",
            "Youth Energy & Elder Wisdom",
            "Accountable Transparent Politics"
          ];

    const groupHtml = items
      .map(
        (txt) => `
      <span class="motto-item">${esc(txt)}</span>
      <span class="motto-sep" aria-hidden="true"></span>`
      )
      .join("");

    return `
      <div class="motto-marquee ${dark ? "motto-marquee--dark" : ""}" aria-hidden="true">
        <div class="motto-track">
          <div class="motto-group">${groupHtml}</div>
          <div class="motto-group">${groupHtml}</div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     HOMEPAGE RENDERER (index.html)
     ------------------------------------------------------------------------ */
  function renderHomePage(c) {
    const main = document.getElementById("page-main");
    if (!main) return;
    const { LINKS, IMAGES } = window.SITE_META;
    const creed = c.philosophy.creedTabs[activeCreedIndex] || c.philosophy.creedTabs[0];
    const heroAnimClass = isInitialRender ? "hero-animate" : "";

    main.innerHTML = `
      <!-- 1. HERO (DARK INDIGO WITH TRANSPARENT CUTOUT PORTRAIT & PARTICLES) -->
      <section class="hero ${heroAnimClass}" id="home">
        <canvas class="hero-particles" aria-hidden="true"></canvas>
        <div class="hero-aura hero-aura--clay" aria-hidden="true"></div>
        <div class="hero-aura hero-aura--indigo" aria-hidden="true"></div>
        <div class="hero-ghost" aria-hidden="true">${esc(c.hero.watermark)}</div>
        <div class="wrap hero-grid">
          <div class="hero-copy">
            <p class="eyebrow">${esc(c.hero.eyebrow)}</p>
            <h1 class="hero-name">
              <span class="line-mask"><span class="line-inner">${esc(c.brandFirst)}</span></span>
              <span class="line-mask"><span class="line-inner">${esc(c.brandLast)}</span></span>
            </h1>
            <ul class="hero-roles">
              ${c.hero.roles.map((r) => `<li>${esc(r)}</li>`).join("")}
            </ul>
            <p class="hero-lede">${esc(c.hero.lede)}</p>
            <div class="hero-actions">
              <a href="about.html" class="btn btn--clay">
                <span>${esc(c.hero.ctaPrimary)}</span>
                ${ICONS.arrowRight}
              </a>
              <a href="campaign.html" class="btn btn--ghost">
                <span>${esc(c.hero.ctaSecondary)}</span>
              </a>
            </div>
            <div class="hero-signature">
              <span class="hero-signature-quote">“${esc(c.lifeQuote)}”</span>
            </div>
          </div>
          <div class="hero-media">
            <div class="hero-portrait-frame">
              <img class="hero-portrait" src="${IMAGES.portraitHero}" alt="${esc(c.hero.portraitAlt)}" />
            </div>
          </div>
        </div>
      </section>

      ${renderMottoMarquee(c, false)}

      <!-- 2. AT A GLANCE (WARM CREAM) -->
      <section class="band band--paper" id="about">
        <div class="wrap glance-grid">
          <div class="glance-bio reveal">
            <p class="eyebrow">${esc(c.atAGlance.eyebrow)}</p>
            <h2 class="h2">${esc(c.atAGlance.title)}</h2>
            ${c.atAGlance.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
            <a href="about.html" class="link-arrow">
              <span>${esc(c.atAGlance.linkText)}</span>
              ${ICONS.arrowRight}
            </a>
          </div>
          <div>
            <ol class="ledger reveal-stagger">
              ${c.atAGlance.ledger
                .map(
                  (row) => `
                <li class="ledger-row">
                  <span class="ledger-period">
                    ${row.current ? '<span class="ledger-dot" aria-hidden="true"></span>' : ""}
                    ${esc(row.period)}
                  </span>
                  <div>
                    <span class="ledger-role">${esc(row.role)}</span>
                    <span class="ledger-org">${esc(row.org)}</span>
                  </div>
                </li>`
                )
                .join("")}
            </ol>
          </div>
        </div>
      </section>

      <!-- 3. POLITICAL PHILOSOPHY & COMMITMENTS (DEEP INDIGO) -->
      <section class="band band--dark" id="vision">
        <div class="wrap philosophy-grid">
          <div class="philosophy-sticky">
            <figure class="philosophy-figure reveal-media">
              <img
                src="${IMAGES.protestYouthMic}"
                alt="${esc(c.philosophy.photoAlt)}"
                style="object-position:center 18%;cursor:zoom-in"
                data-lightbox-src="${IMAGES.protestYouthMic}"
                data-lightbox-cap="${esc(c.philosophy.photoCaption)}"
              />
            </figure>
            <div class="creed-card reveal" aria-live="polite">
              <span class="creed-mark" aria-hidden="true">“</span>
              <blockquote class="creed-quote" id="creed-quote-text">${esc(creed.quote)}</blockquote>
              <div class="creed-meta">
                <span class="creed-author" id="creed-author">— ${esc(creed.attribution)}</span>
                <span class="creed-note" id="creed-note">${esc(creed.note)}</span>
              </div>
              <div class="creed-tabs" role="tablist">
                ${c.philosophy.creedTabs
                  .map(
                    (tab, idx) => `
                  <button type="button" role="tab" class="creed-tab ${idx === activeCreedIndex ? "is-active" : ""}" data-creed-idx="${idx}" aria-selected="${idx === activeCreedIndex}">
                    ${esc(tab.label)}
                  </button>`
                  )
                  .join("")}
              </div>
            </div>
          </div>

          <div>
            <div class="reveal">
              <p class="eyebrow">${esc(c.philosophy.eyebrow)}</p>
              <h2 class="h2">${esc(c.philosophy.title)}</h2>
            </div>

            <div class="pillars-list reveal-stagger">
              ${c.philosophy.pillars
                .map(
                  (p) => `
                <article class="pillar-item">
                  <span class="pillar-num">${esc(p.num)}</span>
                  <div>
                    <h3 class="pillar-title">${esc(p.title)}</h3>
                    <p class="pillar-subhead">${esc(p.subhead)}</p>
                    <p class="pillar-body">${esc(p.body)}</p>
                  </div>
                </article>`
                )
                .join("")}
            </div>

            <a href="campaign.html" class="manifesto-banner reveal">
              <span class="manifesto-badge">${esc(c.philosophy.manifestoBanner.badge)}</span>
              <h3 class="manifesto-title">${esc(c.philosophy.manifestoBanner.title)}</h3>
              <p class="manifesto-desc">${esc(c.philosophy.manifestoBanner.desc)}</p>
              <span class="manifesto-cta">${esc(c.philosophy.manifestoBanner.cta)} ${ICONS.arrowRight}</span>
            </a>

            <p class="commitments-heading reveal">${esc(c.philosophy.commitmentsEyebrow)}</p>
            <div class="accordion reveal-stagger">
              ${c.philosophy.commitments
                .map(
                  (item, idx) => `
                <details ${idx === 0 ? "open" : ""}>
                  <summary>
                    <span>${esc(item.title)}</span>
                    <span class="acc-icon" aria-hidden="true">+</span>
                  </summary>
                  <p class="acc-body">${esc(item.body)}</p>
                </details>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </section>

      <!-- 4. CHRONICLES OF STRUGGLE + FIELD ARCHIVE (WARM CREAM) -->
      <section class="band band--paper" id="silsila">
        <div class="wrap">
          <div class="rail-head reveal">
            <div>
              <p class="eyebrow">${esc(c.chronicles.eyebrow)}</p>
              <h2 class="h2">${esc(c.chronicles.title)}</h2>
              <p class="lead">${esc(c.chronicles.lead)}</p>
            </div>
            <div class="rail-controls">
              <button type="button" class="circle-btn" id="chronicles-prev" aria-label="${esc(c.chronicles.prevAria)}">${ICONS.arrowLeft}</button>
              <button type="button" class="circle-btn" id="chronicles-next" aria-label="${esc(c.chronicles.nextAria)}">${ICONS.arrowRight}</button>
            </div>
          </div>
          <div class="chronicles-rail reveal-stagger" id="chronicles-rail" tabindex="0">
            ${c.chronicles.chapters
              .map(
                (ch) => `
              <a href="${ch.href}" class="chapter-card ${ch.dark ? "chapter-card--dark" : ""}">
                <div class="chapter-thumb">
                  <img src="${ch.image}" alt="${esc(ch.title)}" style="object-position:${ch.imgPos || "center center"}" loading="lazy" />
                  <span class="chapter-num-badge">${esc(ch.num)}</span>
                </div>
                <div class="chapter-body">
                  <span class="chapter-period">${esc(ch.period)}</span>
                  <h3 class="chapter-title">${esc(ch.title)}</h3>
                  <p class="chapter-excerpt">${esc(ch.excerpt)}</p>
                </div>
              </a>`
              )
              .join("")}
          </div>

          <div class="rail-dots" id="chronicles-dots" role="tablist" aria-label="Carousel pagination"></div>

          <div class="rail-footer">
            <a href="silsila.html" class="link-arrow">
              <span>${esc(c.chronicles.allLink)}</span>
              ${ICONS.arrowRight}
            </a>
          </div>
        </div>

        <div class="wrap" style="margin-top:clamp(56px,7vw,88px);padding-top:clamp(48px,6vw,72px);border-top:1px solid var(--rule-light)">
          <div class="reveal">
            <p class="eyebrow">${esc(c.fieldGallery.eyebrow)}</p>
            <h2 class="h2">${esc(c.fieldGallery.title)}</h2>
            <p class="lead">${esc(c.fieldGallery.lead)}</p>
          </div>
          ${renderFieldGalleryMarkup(c.fieldGallery.items)}
        </div>
      </section>

      <!-- 5. SHIBGANJ CAMPAIGN SPOTLIGHT (FULL-BLEED BACKDROP) -->
      <section class="spotlight" id="campaign-spotlight">
        <div class="spotlight-bg" style="background-image:url('${IMAGES.protestNightMics}');background-position:center 28%" aria-hidden="true"></div>
        <div class="wrap spotlight-inner">
          <div class="reveal">
            <p class="eyebrow">${esc(c.spotlight.eyebrow)}</p>
            <h2 class="spotlight-title">${esc(c.spotlight.title)}</h2>
            <p class="spotlight-quote">${esc(c.spotlight.quote)}</p>
          </div>

          <div class="moments-grid reveal-stagger">
            ${c.spotlight.moments
              .map(
                (m) => `
              <div class="moment-col">
                <span class="moment-tag">${esc(m.tag)}</span>
                <h3 class="moment-title">${esc(m.title)}</h3>
                <p class="moment-body">${esc(m.body)}</p>
              </div>`
              )
              .join("")}
          </div>

          <div class="spotlight-actions reveal">
            <a href="campaign.html" class="btn btn--white">
              <span>${esc(c.spotlight.ctaPrimary)}</span>
              ${ICONS.arrowRight}
            </a>
            <a href="${LINKS.voteForSohan}" target="_blank" rel="noopener noreferrer" class="btn btn--ghost">
              <span>${esc(c.spotlight.ctaSecondary)}</span>
              ${ICONS.ext}
            </a>
          </div>
        </div>
      </section>

      <!-- 6. OPINIONS (মতামত), OFFICIAL POSTERS & WRITINGS ARCHIVE (DARKER INDIGO) -->
      <section class="band band--darker" id="opinions">
        <div class="wrap">
          <div class="reveal">
            <p class="eyebrow">${esc(c.opinions.eyebrow)}</p>
            <h2 class="h2">${esc(c.opinions.title)}</h2>
          </div>

          <div class="opinion-stage reveal" id="opinion-stage"></div>

          <div class="reel-bar">
            <div class="reel-label">
              <span>${esc(c.opinions.reelTitle)}</span>
              <span class="reel-count">${c.opinions.items.length}</span>
            </div>
            <div class="rail-controls">
              <button type="button" class="circle-btn" id="opinion-prev" aria-label="${esc(c.opinions.prevAria)}">${ICONS.arrowLeft}</button>
              <button type="button" class="circle-btn" id="opinion-pause" aria-label="${esc(c.opinions.pauseAria)}">${opinionAutoPlay ? "||" : "▶"}</button>
              <button type="button" class="circle-btn" id="opinion-next" aria-label="${esc(c.opinions.nextAria)}">${ICONS.arrowRight}</button>
            </div>
          </div>

          <div class="opinion-reel reveal-stagger" id="opinion-reel">
            ${c.opinions.items
              .map(
                (op, idx) => `
              <button type="button" class="reel-card ${idx === activeOpinionIndex ? "is-active" : ""}" data-op-idx="${idx}">
                <div>
                  ${op.posterImage ? `<img class="reel-card-thumb" src="${op.posterImage}" alt="${esc(op.headline)}" loading="lazy" />` : ""}
                  <div class="reel-card-date">${esc(op.date)}</div>
                  <h4 class="reel-card-title">${esc(op.headline)}</h4>
                </div>
                <p class="reel-card-excerpt">“${esc(op.quote)}”</p>
              </button>`
              )
              .join("")}
          </div>

          <div class="writings-strip reveal">
            <div>
              <span class="manifesto-badge">${esc(c.opinions.writingsStrip.badge)}</span>
              <h3>${esc(c.opinions.writingsStrip.title)}</h3>
              <p>${esc(c.opinions.writingsStrip.desc)}</p>
            </div>
            <a href="${LINKS.shatabdipatra}" target="_blank" rel="noopener noreferrer" class="btn btn--clay">
              <span>${esc(c.opinions.writingsStrip.cta)}</span>
              ${ICONS.ext}
            </a>
          </div>
        </div>
      </section>

      <!-- 7. CONTACT (WHITE BG + WARM PAPER CARDS) -->
      <section class="band band--white" id="contact">
        <div class="wrap contact-grid">
          <div class="reveal">
            <p class="eyebrow">${esc(c.contact.eyebrow)}</p>
            <h2 class="h2">${esc(c.contact.title)}</h2>
            <p class="lead">${esc(c.contact.note)}</p>

            <div class="contact-direct">
              <a class="contact-email-link" href="mailto:${LINKS.email}">${LINKS.email}</a>
              <div class="contact-meta-row">
                <span>${esc(c.contact.phoneLabel)}: <a href="${LINKS.phoneHref}">${LINKS.phoneDisplay}</a></span>
                <span>${esc(c.contact.locationLabel)}: <strong>${esc(c.contact.locationValue)}</strong></span>
              </div>
            </div>

            <div class="social-grid reveal-stagger">
              ${c.contact.socials
                .map(
                  (s) => `
                <a class="social-card" href="${s.url}" ${s.url.startsWith("http") ? 'target="_blank" rel="noopener noreferrer"' : ""}>
                  <span class="social-icon-circle">${ICONS[s.icon] || ICONS.globe}</span>
                  <span>
                    <span class="social-name">${esc(s.name)}</span>
                    <span class="social-handle">${esc(s.handle)}</span>
                  </span>
                </a>`
                )
                .join("")}
            </div>
          </div>

          <div class="form-card reveal" id="contact-form-wrap">
            <h3>${esc(c.contact.form.heading)}</h3>
            <form id="contact-form">
              <div class="field">
                <label for="cf-name">${esc(c.contact.form.nameLabel)}</label>
                <input id="cf-name" name="name" type="text" required placeholder="${esc(c.contact.form.namePlaceholder)}" />
              </div>
              <div class="field">
                <label for="cf-email">${esc(c.contact.form.emailLabel)}</label>
                <input id="cf-email" name="email" type="email" required placeholder="${esc(c.contact.form.emailPlaceholder)}" />
              </div>
              <div class="field">
                <label for="cf-topic">${esc(c.contact.form.topicLabel)}</label>
                <select id="cf-topic" name="topic">
                  ${c.contact.form.topicOptions.map((opt) => `<option value="${esc(opt)}">${esc(opt)}</option>`).join("")}
                </select>
              </div>
              <div class="field">
                <label for="cf-msg">${esc(c.contact.form.messageLabel)}</label>
                <textarea id="cf-msg" name="message" required placeholder="${esc(c.contact.form.messagePlaceholder)}"></textarea>
              </div>
              <button type="submit" class="btn btn--clay" style="width:100%">
                <span>${esc(c.contact.form.submit)}</span>
                ${ICONS.arrowRight}
              </button>
            </form>
          </div>
        </div>
      </section>
    `;

    bindCreedTabs(c);
    bindSmoothAccordion();
    bindChroniclesRail();
    renderOpinionStage(c, false);
    bindOpinionControls(c);
    bindContactForm(c);
    bindLightbox();
    startOpinionAutoPlay(c);
  }

  function bindCreedTabs(c) {
    const buttons = document.querySelectorAll("[data-creed-idx]");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextIdx = Number(btn.getAttribute("data-creed-idx")) || 0;
        if (nextIdx === activeCreedIndex) return;
        activeCreedIndex = nextIdx;
        const item = c.philosophy.creedTabs[activeCreedIndex];
        if (!item) return;
        const q = document.getElementById("creed-quote-text");
        const a = document.getElementById("creed-author");
        const n = document.getElementById("creed-note");
        const meta = a ? a.parentElement : null;
        if (q) {
          q.textContent = item.quote;
          q.classList.remove("creed-fade");
          void q.offsetWidth;
          q.classList.add("creed-fade");
        }
        if (a) a.textContent = "— " + item.attribution;
        if (n) n.textContent = item.note;
        if (meta) {
          meta.classList.remove("creed-fade");
          void meta.offsetWidth;
          meta.classList.add("creed-fade");
        }
        buttons.forEach((b, idx) => {
          b.classList.toggle("is-active", idx === activeCreedIndex);
          b.setAttribute("aria-selected", String(idx === activeCreedIndex));
        });
      });
    });
  }

  function stopChroniclesAutoPlay() {
    if (chroniclesTimer) {
      clearInterval(chroniclesTimer);
      chroniclesTimer = null;
    }
    if (typeof chroniclesCleanup === "function") {
      chroniclesCleanup();
      chroniclesCleanup = null;
    }
  }

  function bindChroniclesRail() {
    stopChroniclesAutoPlay();
    const rail = document.getElementById("chronicles-rail");
    const prev = document.getElementById("chronicles-prev");
    const next = document.getElementById("chronicles-next");
    const dotsWrap = document.getElementById("chronicles-dots");
    if (!rail) return;

    let currentIdx = 0;
    let stopCount = 1;
    let paused = false;
    let scrollSyncRaf = null;

    function getMetrics() {
      const card = rail.querySelector(".chapter-card");
      const gap = parseFloat(window.getComputedStyle(rail).columnGap || window.getComputedStyle(rail).gap) || 22;
      const stepW = card ? card.getBoundingClientRect().width + gap : Math.max(280, rail.clientWidth / 3);
      const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
      const count = maxScroll <= 4 ? 1 : Math.max(2, Math.round(maxScroll / stepW) + 1);
      return { stepW, maxScroll, count };
    }

    function updateActiveDot(idx) {
      currentIdx = Math.max(0, Math.min(stopCount - 1, idx));
      if (!dotsWrap) return;
      dotsWrap.querySelectorAll(".rail-dot").forEach((dot, i) => {
        const active = i === currentIdx;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", String(active));
      });
    }

    function goTo(idx) {
      const { stepW, maxScroll, count } = getMetrics();
      stopCount = count;
      const target = ((idx % stopCount) + stopCount) % stopCount;
      const left = target === stopCount - 1 ? maxScroll : Math.min(maxScroll, Math.round(target * stepW));
      rail.scrollTo({ left, behavior: "smooth" });
      updateActiveDot(target);
      restartTimer();
    }

    function renderDots() {
      const { count } = getMetrics();
      stopCount = count;
      if (!dotsWrap) return;
      if (stopCount <= 1) {
        dotsWrap.innerHTML = "";
        return;
      }
      if (currentIdx >= stopCount) currentIdx = stopCount - 1;
      dotsWrap.innerHTML = Array.from({ length: stopCount }, (_, i) => {
        const active = i === currentIdx;
        return `<button type="button" role="tab" class="rail-dot ${active ? "is-active" : ""}" data-rail-dot="${i}" aria-selected="${active}" aria-label="Slide ${i + 1}"></button>`;
      }).join("");
      dotsWrap.querySelectorAll("[data-rail-dot]").forEach((btn) => {
        btn.addEventListener("click", () => {
          goTo(Number(btn.getAttribute("data-rail-dot")) || 0);
        });
      });
    }

    function restartTimer() {
      if (chroniclesTimer) {
        clearInterval(chroniclesTimer);
        chroniclesTimer = null;
      }
      if (prefersReducedMotion()) return;
      chroniclesTimer = setInterval(() => {
        if (paused || document.hidden || stopCount <= 1) return;
        const rect = rail.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return;
        goTo(currentIdx + 1);
      }, 3800);
    }

    const onScroll = () => {
      if (scrollSyncRaf) return;
      scrollSyncRaf = window.requestAnimationFrame(() => {
        scrollSyncRaf = null;
        const { stepW, maxScroll, count } = getMetrics();
        if (count !== stopCount) renderDots();
        if (maxScroll <= 4) {
          updateActiveDot(0);
          return;
        }
        const approx = rail.scrollLeft >= maxScroll - 8 ? stopCount - 1 : Math.round(rail.scrollLeft / stepW);
        updateActiveDot(approx);
      });
    };

    const onPause = () => {
      paused = true;
    };
    const onResume = () => {
      paused = false;
    };
    const onResize = () => {
      renderDots();
    };

    if (prev) prev.addEventListener("click", () => goTo(currentIdx - 1));
    if (next) next.addEventListener("click", () => goTo(currentIdx + 1));

    const pauseTargets = [rail, prev, next, dotsWrap].filter(Boolean);
    pauseTargets.forEach((el) => {
      el.addEventListener("pointerenter", onPause);
      el.addEventListener("pointerleave", onResume);
      el.addEventListener("focusin", onPause);
      el.addEventListener("focusout", onResume);
    });

    rail.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    chroniclesCleanup = () => {
      rail.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      pauseTargets.forEach((el) => {
        el.removeEventListener("pointerenter", onPause);
        el.removeEventListener("pointerleave", onResume);
        el.removeEventListener("focusin", onPause);
        el.removeEventListener("focusout", onResume);
      });
    };

    renderDots();
    restartTimer();
  }

  function renderOpinionStage(c, animate = true) {
    const stage = document.getElementById("opinion-stage");
    if (!stage) return;
    const op = c.opinions.items[activeOpinionIndex] || c.opinions.items[0];

    const progressHtml =
      opinionAutoPlay && !prefersReducedMotion()
        ? '<div class="opinion-progress" aria-hidden="true"><div class="opinion-progress-bar"></div></div>'
        : "";

    const leftPoster = op.posterImage
      ? `
      <div class="opinion-poster opinion-poster--graphic">
        <img
          class="opinion-poster-img"
          src="${op.posterImage}"
          alt="${esc(op.headline)}"
          data-lightbox-src="${op.posterImage}"
          data-lightbox-cap="${esc(op.headline)} — ${esc(op.date)}"
        />
        <span class="poster-zoom-hint">${esc(c.opinions.zoomPosterHint)}</span>
        ${progressHtml}
      </div>`
      : `
      <div class="opinion-poster">
        <div class="poster-top">
          <span class="poster-pill">${esc(op.category)}</span>
          <span class="poster-date">${esc(op.date)}</span>
        </div>
        <div>
          <blockquote class="poster-quote">“${esc(op.quote)}”</blockquote>
          ${op.originalBn ? `<p class="poster-original">“${esc(op.originalBn)}”</p>` : ""}
        </div>
        <div class="poster-foot">
          <span class="poster-sign">— ${esc(c.brand)}</span>
          <span class="poster-tag">${esc(c.nav.campaign)}</span>
        </div>
        ${progressHtml}
      </div>`;

    stage.classList.toggle("is-animated", Boolean(animate));
    stage.classList.toggle("is-paused", !opinionAutoPlay);
    stage.innerHTML = `
      ${leftPoster}
      <div class="opinion-detail">
        <span class="featured-indicator">
          <span class="featured-dot" aria-hidden="true"></span>
          ${esc(c.opinions.featuredBadge)} · ${activeOpinionIndex + 1}/${c.opinions.items.length}
        </span>
        <span class="opinion-detail-date">${esc(op.date)}</span>
        <h3 class="opinion-detail-title">${esc(op.headline)}</h3>
        ${op.posterImage ? `<p class="opinion-detail-context" style="color:var(--on-dark);font-family:var(--quote);font-size:1.06rem;margin-bottom:14px">“${esc(op.quote)}”</p>` : ""}
        <p class="opinion-detail-context">${esc(op.context)}</p>
        <div class="opinion-detail-actions">
          <a href="${op.link}" target="_blank" rel="noopener noreferrer" class="btn btn--clay">
            <span>${esc(c.opinions.viewOnFb)}</span>
            ${ICONS.ext}
          </a>
          <button type="button" class="btn btn--ghost" id="copy-featured-quote">
            <span>${esc(c.opinions.copyBtn)}</span>
          </button>
        </div>
      </div>
    `;

    const copyBtn = document.getElementById("copy-featured-quote");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const text = `“${op.quote}” — ${c.brand} (${op.date})`;
        copyToClipboard(text, copyBtn, c.opinions.copiedBtn, c.opinions.copyBtn);
      });
    }

    document.querySelectorAll("[data-op-idx]").forEach((card, idx) => {
      card.classList.toggle("is-active", idx === activeOpinionIndex);
    });

    bindLightbox();
    bindCardTiltAndGlow(stage);
    bindMagneticElements(stage);
  }

  function bindOpinionControls(c) {
    const reel = document.getElementById("opinion-reel");
    const stage = document.getElementById("opinion-stage");
    const cards = document.querySelectorAll("[data-op-idx]");
    const prev = document.getElementById("opinion-prev");
    const next = document.getElementById("opinion-next");
    const pause = document.getElementById("opinion-pause");

    function selectOpinion(idx, scrollCard) {
      const total = c.opinions.items.length;
      activeOpinionIndex = ((idx % total) + total) % total;
      renderOpinionStage(c, true);
      if (opinionAutoPlay) startOpinionAutoPlay(c);
      if (scrollCard && reel) {
        const target = reel.querySelector(`[data-op-idx="${activeOpinionIndex}"]`);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
        }
      }
    }

    cards.forEach((card) => {
      card.addEventListener("click", () => {
        selectOpinion(Number(card.getAttribute("data-op-idx")), false);
      });
    });

    if (prev) prev.addEventListener("click", () => selectOpinion(activeOpinionIndex - 1, true));
    if (next) next.addEventListener("click", () => selectOpinion(activeOpinionIndex + 1, true));
    if (pause) {
      pause.addEventListener("click", () => {
        opinionAutoPlay = !opinionAutoPlay;
        pause.textContent = opinionAutoPlay ? "||" : "▶";
        if (stage) stage.classList.toggle("is-paused", !opinionAutoPlay);
        if (opinionAutoPlay) {
          renderOpinionStage(c, false);
          startOpinionAutoPlay(c);
        } else {
          stopOpinionAutoPlay();
        }
      });
    }
  }

  function stopOpinionAutoPlay() {
    if (opinionTimer) {
      clearInterval(opinionTimer);
      opinionTimer = null;
    }
  }

  function startOpinionAutoPlay(c) {
    stopOpinionAutoPlay();
    if (!opinionAutoPlay || getPageKey() !== "home") return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    opinionTimer = setInterval(() => {
      if (document.hidden) return;
      activeOpinionIndex = (activeOpinionIndex + 1) % c.opinions.items.length;
      renderOpinionStage(c, true);
    }, 8000);
  }

  function bindContactForm(c) {
    const form = document.getElementById("contact-form");
    const wrap = document.getElementById("contact-form-wrap");
    if (!form || !wrap) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const topic = String(data.get("topic") || "").trim();
      const msg = String(data.get("message") || "").trim();

      const subject = encodeURIComponent(`[${topic}] Message from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${msg}`);
      const mailtoHref = `mailto:${window.SITE_META.LINKS.email}?subject=${subject}&body=${body}`;

      wrap.innerHTML = `
        <div class="form-success">
          <h4>${esc(c.contact.form.successTitle)}</h4>
          <p>${esc(c.contact.form.successBody)}</p>
          <div class="form-success-actions">
            <a href="${mailtoHref}" class="btn btn--clay">${esc(c.contact.form.openMailBtn)} ${ICONS.arrowRight}</a>
            <button type="button" class="btn btn--subtle" id="reset-contact-form">${esc(c.contact.form.resetBtn)}</button>
          </div>
        </div>
      `;

      const resetBtn = document.getElementById("reset-contact-form");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => renderAll());
      }
    });
  }

  /* ------------------------------------------------------------------------
     ABOUT SUBPAGE (about.html)
     ------------------------------------------------------------------------ */
  function renderAboutPage(c) {
    const main = document.getElementById("page-main");
    if (!main) return;
    const { IMAGES } = window.SITE_META;
    const ap = c.aboutPage;
    const heroAnimClass = isInitialRender ? "hero-animate" : "";

    main.innerHTML = `
      <section class="sub-hero ${heroAnimClass}">
        <canvas class="hero-particles" aria-hidden="true"></canvas>
        <div class="hero-aura hero-aura--clay" aria-hidden="true"></div>
        <div class="sub-hero-bg" style="background-image:url('${IMAGES.protestNightMics}');background-position:center 28%" aria-hidden="true"></div>
        <div class="sub-watermark" aria-hidden="true">${esc(c.hero.watermark)}</div>
        <div class="wrap sub-hero-inner">
          <a href="index.html" class="sub-back">${ICONS.arrowLeft} <span>${esc(ap.backHome)}</span></a>
          <p class="eyebrow">${esc(ap.eyebrow)}</p>
          <h1 class="sub-title"><span class="line-mask"><span class="line-inner">${esc(ap.title)}</span></span></h1>
          <p class="lead">${esc(ap.subtitle)}</p>
        </div>
      </section>

      <section class="band band--paper">
        <div class="wrap bio-layout">
          <aside class="bio-sidebar">
            <div class="reveal-media">
              <img class="arched-portrait" src="${IMAGES.portraitHero}" alt="${esc(c.hero.portraitAlt)}" />
            </div>
            <h2 class="bio-side-name">${esc(c.brand)}</h2>
            <p class="bio-side-role">${esc(ap.sidebarRole)}</p>
            <ul class="bio-meta-list">
              ${ap.meta
                .map(
                  (m) => `
                <li>
                  <span class="bio-meta-label">${esc(m.label)}</span>
                  <strong>${esc(m.value)}</strong>
                </li>`
                )
                .join("")}
            </ul>
            <p class="bio-toc-title">${esc(ap.tocTitle)}</p>
            <ol class="bio-toc" id="bio-toc">
              ${ap.chapters
                .map(
                  (ch, idx) => `
                <li>
                  <a href="#${ch.id}" class="${idx === 0 ? "is-active" : ""}">${esc(ch.num)}. ${esc(ch.title)}</a>
                </li>`
                )
                .join("")}
            </ol>
          </aside>

          <article class="bio-article">
            ${ap.chapters
              .map(
                (ch) => `
              <section class="bio-chapter reveal" id="${ch.id}">
                <span class="bio-chapter-num">${esc(ch.num)}</span>
                <h2>${esc(ch.title)}</h2>
                ${ch.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
                ${
                  ch.figure
                    ? `
                  <figure class="bio-figure reveal-media">
                    <img
                      src="${ch.figure.src}"
                      alt="${esc(ch.figure.caption)}"
                      style="object-position:${ch.figure.pos || "center center"}"
                      data-lightbox-src="${ch.figure.src}"
                      data-lightbox-cap="${esc(ch.figure.caption)}"
                      loading="lazy"
                    />
                    <figcaption>${esc(ch.figure.caption)}</figcaption>
                  </figure>`
                    : ""
                }
              </section>`
              )
              .join("")}

            <div class="next-box reveal">
              <div>
                <p class="eyebrow" style="margin-bottom:8px">${esc(ap.nextBox.eyebrow)}</p>
                <h3>${esc(ap.nextBox.title)}</h3>
                <p>${esc(ap.nextBox.desc)}</p>
              </div>
              <a href="silsila.html" class="btn btn--clay">
                <span>${esc(ap.nextBox.cta)}</span>
                ${ICONS.arrowRight}
              </a>
            </div>
          </article>
        </div>
      </section>
    `;

    bindBioTocSpy();
    bindLightbox();
  }

  function bindBioTocSpy() {
    const sections = document.querySelectorAll(".bio-chapter");
    const links = document.querySelectorAll("#bio-toc a");
    if (!sections.length || !links.length || !("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            links.forEach((a) => {
              a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
            });
          }
        });
      },
      { rootMargin: "-20% 0px -65% 0px" }
    );
    sections.forEach((sec) => io.observe(sec));
  }

  /* ------------------------------------------------------------------------
     SILSILA SUBPAGE (silsila.html)
     ------------------------------------------------------------------------ */
  function renderSilsilaPage(c) {
    const main = document.getElementById("page-main");
    if (!main) return;
    const { IMAGES } = window.SITE_META;
    const sp = c.silsilaPage;
    const heroAnimClass = isInitialRender ? "hero-animate" : "";

    main.innerHTML = `
      <section class="sub-hero ${heroAnimClass}">
        <canvas class="hero-particles" aria-hidden="true"></canvas>
        <div class="hero-aura hero-aura--clay" aria-hidden="true"></div>
        <div class="sub-hero-bg" style="background-image:url('${IMAGES.protestNightMics}');background-position:center 28%" aria-hidden="true"></div>
        <div class="sub-watermark" aria-hidden="true">${esc(sp.title)}</div>
        <div class="wrap sub-hero-inner">
          <a href="index.html" class="sub-back">${ICONS.arrowLeft} <span>${esc(sp.backHome)}</span></a>
          <p class="eyebrow">${esc(sp.eyebrow)}</p>
          <h1 class="sub-title"><span class="line-mask"><span class="line-inner">${esc(sp.title)}</span></span></h1>
          <p class="lead">${esc(sp.subtitle)}</p>
        </div>
      </section>

      <section class="band band--paper">
        <div class="wrap">
          <div class="tl-wrap" id="timeline-wrap">
            <div class="tl-track" aria-hidden="true"><div class="tl-fill" id="tl-fill"></div></div>
            ${sp.chapters
              .map(
                (ch) => `
              <article class="tl-item ${ch.dark ? "tl-item--dark" : ""} reveal" id="${ch.id}">
                <span class="tl-node" aria-hidden="true"></span>
                <div class="tl-card">
                  <div class="tl-media reveal-media">
                    <img
                      src="${ch.image}"
                      alt="${esc(ch.title)}"
                      style="object-position:${ch.imgPos || "center center"};cursor:zoom-in"
                      data-lightbox-src="${ch.image}"
                      data-lightbox-cap="${esc(ch.title)}"
                      loading="lazy"
                    />
                  </div>
                  <div class="tl-body">
                    <div class="tl-meta">
                      <span class="tl-num">${esc(ch.num)}</span>
                      <span class="tl-period">${esc(ch.period)}</span>
                    </div>
                    <h2>${esc(ch.title)}</h2>
                    <p class="tl-summary">${esc(ch.summary)}</p>
                    <ul class="tl-bullets">
                      ${ch.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}
                    </ul>
                    ${
                      ch.cta
                        ? `<div class="tl-cta"><a href="${ch.cta.href}" class="btn btn--clay">${esc(ch.cta.text)} ${ICONS.arrowRight}</a></div>`
                        : ""
                    }
                  </div>
                </div>
              </article>`
              )
              .join("")}
          </div>
        </div>
      </section>

      <section class="band band--dark">
        <div class="wrap">
          <p class="eyebrow">${esc(sp.statsEyebrow)}</p>
          <div class="stats-grid reveal-stagger">
            ${sp.stats
              .map(
                (st) => `
              <div>
                <span class="stat-val">${esc(st.value)}</span>
                <span class="stat-label">${esc(st.label)}</span>
              </div>`
              )
              .join("")}
          </div>

          <h2 class="h2 reveal">${esc(sp.rolesTitle)}</h2>
          <div class="role-grid reveal-stagger">
            ${sp.roles
              .map(
                (r) => `
              <div class="role-box">
                <span class="role-box-tag">${esc(r.tag)}</span>
                <h3>${esc(r.title)}</h3>
                <p>${esc(r.org)}</p>
              </div>`
              )
              .join("")}
          </div>

          <div style="margin-top:clamp(56px,7vw,84px);padding-top:clamp(44px,6vw,68px);border-top:1px solid var(--rule-dark)">
            <p class="eyebrow">${esc(c.fieldGallery.eyebrow)}</p>
            <h2 class="h2">${esc(c.fieldGallery.title)}</h2>
            ${renderFieldGalleryMarkup(c.fieldGallery.items)}
          </div>
        </div>
      </section>
    `;

    updateTimelineFill();
    bindLightbox();
  }

  function updateTimelineFill() {
    const wrap = document.getElementById("timeline-wrap");
    const fill = document.getElementById("tl-fill");
    if (!wrap || !fill) return;
    const rect = wrap.getBoundingClientRect();
    const viewMid = window.innerHeight * 0.58;
    const progress = Math.max(0, Math.min(1, (viewMid - rect.top) / Math.max(1, rect.height)));
    fill.style.height = `${(progress * 100).toFixed(1)}%`;
    wrap.classList.toggle("has-progress", progress > 0.01);

    wrap.querySelectorAll(".tl-item").forEach((item) => {
      const itemRect = item.getBoundingClientRect();
      item.classList.toggle("is-reached", itemRect.top + 32 <= viewMid);
    });
  }

  /* ------------------------------------------------------------------------
     CAMPAIGN SUBPAGE (campaign.html — Vote for Sohan)
     ------------------------------------------------------------------------ */
  function renderCampaignPage(c) {
    const main = document.getElementById("page-main");
    if (!main) return;
    const { LINKS, IMAGES } = window.SITE_META;
    const cp = c.campaignPage;
    const heroAnimClass = isInitialRender ? "hero-animate" : "";
    const stepLabels = currentLang === "bn" ? ["১", "২", "৩", "৪", "৫"] : ["1", "2", "3", "4", "5"];
    const stepLinks = [
      "silsila.html#ch-01",
      "silsila.html#ch-02",
      "silsila.html#ch-03",
      "silsila.html#ch-04",
      "campaign.html"
    ];

    main.innerHTML = `
      <section class="sub-hero ${heroAnimClass}">
        <canvas class="hero-particles" aria-hidden="true"></canvas>
        <div class="hero-aura hero-aura--clay" aria-hidden="true"></div>
        <div class="sub-hero-bg" style="background-image:url('${IMAGES.protestNightMics}');background-position:center 28%" aria-hidden="true"></div>
        <div class="sub-watermark" aria-hidden="true">${esc(cp.watermark)}</div>
        <div class="wrap sub-hero-inner">
          <a href="silsila.html" class="sub-back">${ICONS.arrowLeft} <span>${esc(cp.backSilsila)}</span></a>
          <p class="eyebrow">${esc(cp.eyebrow)}</p>
          <h1 class="sub-title"><span class="line-mask"><span class="line-inner">${esc(cp.title)}</span></span></h1>
          <p class="lead">${esc(cp.subtitle)}</p>
          <div class="chapter-stepper" aria-label="Chapters">
            ${stepLabels
              .map(
                (lbl, idx) => `
              <a href="${stepLinks[idx]}" class="step-circle ${idx === 4 ? "is-current" : ""}" aria-current="${idx === 4 ? "page" : "false"}">${lbl}</a>`
              )
              .join("")}
            <a href="${LINKS.voteForSohan}" target="_blank" rel="noopener noreferrer" class="btn btn--clay" style="margin-left:10px;padding:9px 18px;font-size:0.86rem">
              <span>${esc(c.spotlight.ctaSecondary)}</span> ${ICONS.ext}
            </a>
          </div>
        </div>
      </section>

      ${renderMottoMarquee(c, true)}

      <section class="band band--paper">
        <div class="wrap">
          <div class="campaign-panel reveal">
            <div class="role-table-card">
              <h2 class="role-table-head">${esc(cp.tableTitle)}</h2>
              <table class="role-table">
                <thead>
                  <tr>
                    ${cp.tableHeaders.map((h) => `<th>${esc(h)}</th>`).join("")}
                  </tr>
                </thead>
                <tbody>
                  ${cp.tableRows
                    .map(
                      (row) => `
                    <tr class="${row.current ? "is-current" : ""}">
                      <td>${esc(row.role)}</td>
                      <td>${esc(row.org)}</td>
                      <td>${esc(row.period)}</td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>

            <figure class="campaign-side-fig reveal-media">
              <img src="${cp.figureSrc}" alt="${esc(cp.figureCaption)}" data-lightbox-src="${cp.figureSrc}" data-lightbox-cap="${esc(cp.figureCaption)}" />
              <figcaption>${esc(cp.figureCaption)}</figcaption>
            </figure>
          </div>

          <div>
            <div class="reveal">
              <p class="eyebrow">${esc(cp.agendaEyebrow)}</p>
              <h2 class="h2">${esc(cp.agendaTitle)}</h2>
            </div>
            <div class="agenda-grid reveal-stagger">
              ${cp.agendaItems
                .map(
                  (a) => `
                <article class="agenda-card">
                  <span class="agenda-num">${esc(a.num)}</span>
                  <h3>${esc(a.title)}</h3>
                  <p>${esc(a.body)}</p>
                </article>`
                )
                .join("")}
            </div>
          </div>

          <div style="margin-top:clamp(56px,7vw,84px);padding-top:clamp(44px,6vw,68px);border-top:1px solid var(--rule-light)">
            <div class="reveal">
              <p class="eyebrow">${esc(cp.galleryEyebrow)}</p>
              <h2 class="h2">${esc(cp.galleryTitle)}</h2>
            </div>
            ${renderFieldGalleryMarkup(cp.galleryPhotos)}
          </div>
        </div>
      </section>

      <section class="band band--darker" id="opinion-archive">
        <div class="wrap">
          <div class="reveal">
            <p class="eyebrow">${esc(cp.archiveEyebrow)}</p>
            <h2 class="h2">${esc(cp.archiveTitle)}</h2>
          </div>

          <div class="filter-pills" id="archive-filters">
            ${cp.filters
              .map(
                (f) => `
              <button type="button" class="filter-pill ${f.key === activeArchiveFilter ? "is-active" : ""}" data-filter="${f.key}">
                ${esc(f.label)}
              </button>`
              )
              .join("")}
          </div>

          <div class="archive-grid reveal-stagger" id="archive-grid"></div>
        </div>
      </section>

      <section class="band band--paper" style="padding-block:clamp(48px,6vw,76px)">
        <div class="wrap page-nav-grid reveal-stagger">
          <a href="${cp.prevCard.href}" class="page-nav-card">
            <span class="page-nav-eyebrow">${esc(cp.prevCard.eyebrow)}</span>
            <span class="page-nav-title">← ${esc(cp.prevCard.title)}</span>
          </a>
          <a href="${cp.nextCard.href}" class="page-nav-card page-nav-card--next">
            <span class="page-nav-eyebrow">${esc(cp.nextCard.eyebrow)}</span>
            <span class="page-nav-title">${esc(cp.nextCard.title)} →</span>
          </a>
        </div>
      </section>
    `;

    renderArchiveCards(c, false);
    bindArchiveFilters(c);
    bindLightbox();
  }

  function renderArchiveCards(c, animateFilter = false) {
    const grid = document.getElementById("archive-grid");
    if (!grid) return;
    const filtered = c.opinions.items.filter(
      (item) => activeArchiveFilter === "all" || item.categoryKey === activeArchiveFilter
    );

    if (animateFilter) {
      grid.classList.add("is-visible");
    }

    grid.innerHTML = filtered
      .map(
        (op, idx) => `
      <article class="archive-card ${animateFilter ? "is-entering" : ""}" ${animateFilter ? `style="animation-delay:${Math.min(idx * 45, 360)}ms"` : ""}>
        <div>
          ${
            op.posterImage
              ? `<img class="archive-poster-thumb" src="${op.posterImage}" alt="${esc(op.headline)}" data-lightbox-src="${op.posterImage}" data-lightbox-cap="${esc(op.headline)} — ${esc(op.date)}" loading="lazy" />`
              : ""
          }
          <div class="archive-card-head">
            <span class="archive-cat">${esc(op.category)}</span>
            <span class="archive-date">${esc(op.date)}</span>
          </div>
          <h3>${esc(op.headline)}</h3>
          <blockquote class="archive-quote">“${esc(op.quote)}”</blockquote>
        </div>
        <div class="archive-card-foot">
          <a href="${op.link}" target="_blank" rel="noopener noreferrer" class="archive-fb-link">
            ${esc(c.opinions.viewOnFb)} ↗
          </a>
          <button type="button" class="copy-mini" data-copy-quote="${esc(op.quote)}" data-copy-date="${esc(op.date)}">
            ${esc(c.opinions.copyBtn)}
          </button>
        </div>
      </article>`
      )
      .join("");

    grid.querySelectorAll("[data-copy-quote]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = btn.getAttribute("data-copy-quote");
        const d = btn.getAttribute("data-copy-date");
        copyToClipboard(`“${q}” — ${c.brand} (${d})`, btn, c.opinions.copiedBtn, c.opinions.copyBtn);
      });
    });

    bindLightbox();
    bindCardTiltAndGlow(grid);
  }

  function bindArchiveFilters(c) {
    const pills = document.querySelectorAll("#archive-filters [data-filter]");
    pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        activeArchiveFilter = pill.getAttribute("data-filter") || "all";
        pills.forEach((p) => p.classList.toggle("is-active", p === pill));
        renderArchiveCards(c, true);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Shared Utilities: Clipboard, Lightbox, Header Scroll, Scroll Reveal
     ------------------------------------------------------------------------ */
  function copyToClipboard(text, btn, doneLabel, defaultLabel) {
    const onDone = () => {
      btn.textContent = doneLabel;
      setTimeout(() => {
        btn.textContent = defaultLabel;
      }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone).catch(() => fallbackCopy(text, onDone));
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      cb();
    } catch (_) {
      /* ignore */
    }
    document.body.removeChild(ta);
  }

  function bindLightbox() {
    let modal = document.getElementById("photo-lightbox");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "photo-lightbox";
      modal.className = "lightbox";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-hidden", "true");
      modal.innerHTML = `
        <button type="button" class="lightbox-close" id="lightbox-close" aria-label="Close">×</button>
        <div class="lightbox-inner">
          <img id="lightbox-img" src="" alt="" />
          <p class="lightbox-caption" id="lightbox-cap"></p>
        </div>
      `;
      document.body.appendChild(modal);

      const closeModal = () => {
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
      };

      modal.addEventListener("click", (e) => {
        if (e.target === modal || e.target.id === "lightbox-close") {
          closeModal();
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeModal();
      });
    }

    document.querySelectorAll("[data-lightbox-src]").forEach((img) => {
      if (img.dataset.lbBound === "1") return;
      img.dataset.lbBound = "1";
      img.addEventListener("click", () => {
        const lImg = document.getElementById("lightbox-img");
        const lCap = document.getElementById("lightbox-cap");
        if (lImg) {
          lImg.src = img.getAttribute("data-lightbox-src");
          lImg.alt = img.getAttribute("data-lightbox-cap") || "";
        }
        if (lCap) lCap.textContent = img.getAttribute("data-lightbox-cap") || "";
        modal.classList.add("is-open");
        modal.setAttribute("aria-hidden", "false");
      });
    });
  }

  function ensureScrollProgress() {
    let bar = document.getElementById("scroll-progress");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "scroll-progress";
      bar.className = "scroll-progress";
      bar.setAttribute("aria-hidden", "true");
      document.body.prepend(bar);
    }
    return bar;
  }

  function updateScrollProgress() {
    const bar = document.getElementById("scroll-progress");
    if (!bar) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.max(0, Math.min(1, window.scrollY / docHeight)) : 0;
    bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  function setupScrollReveal() {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }
    const nodes = document.querySelectorAll(".reveal, .reveal-stagger, .reveal-media");
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }
    const viewportH = window.innerHeight || 800;
    revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px 40px 0px" }
    );
    const immediateNodes = [];
    nodes.forEach((n) => {
      const rect = n.getBoundingClientRect();
      if (rect.top < viewportH * 0.96) {
        if (isInitialRender && rect.bottom > 0) {
          immediateNodes.push(n);
        } else {
          n.classList.add("is-visible");
        }
      } else {
        revealObserver.observe(n);
      }
    });

    if (immediateNodes.length) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          immediateNodes.forEach((n) => n.classList.add("is-visible"));
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Immersive Motion Suite:
     Intro Curtain, Hero Particles, Parallax, 3D Tilt & Spotlight Glow,
     Magnetic Buttons, Smooth Accordion, Bilingual Stat Counters, Cursor Halo
     ------------------------------------------------------------------------ */
  function playIntroCurtain(brand) {
    if (prefersReducedMotion()) return;
    const curtain = document.createElement("div");
    curtain.className = "page-curtain";
    curtain.setAttribute("aria-hidden", "true");
    curtain.innerHTML = `<span class="page-curtain-mark"><span>${esc(brand)}</span><span class="page-curtain-dot"></span></span>`;
    document.body.appendChild(curtain);
    setTimeout(() => {
      if (curtain.parentNode) curtain.parentNode.removeChild(curtain);
    }, 950);
  }

  function initHeroParticles() {
    if (particleRafId) {
      cancelAnimationFrame(particleRafId);
      particleRafId = null;
    }
    if (typeof particleCleanup === "function") {
      particleCleanup();
      particleCleanup = null;
    }
    if (prefersReducedMotion()) return;

    const canvas = document.querySelector(".hero-particles");
    if (!canvas) return;
    const host = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    if (!host || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    const pointer = { x: -9999, y: -9999, active: false };
    const isSubHero = host.classList.contains("sub-hero");
    const count = isSubHero ? 26 : 42;
    const particles = [];

    function resize() {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();

    for (let i = 0; i < count; i++) {
      const warm = i % 3 !== 0;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -(0.14 + Math.random() * 0.34),
        r: 1.1 + Math.random() * 2.1,
        alpha: 0.2 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        color: warm ? "236, 138, 99" : "180, 202, 245"
      });
    }

    const onMove = (e) => {
      const rect = host.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const onResize = () => resize();

    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    particleCleanup = () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
    };

    function tick(now) {
      particleRafId = requestAnimationFrame(tick);
      if (document.hidden) return;
      const rect = host.getBoundingClientRect();
      if (rect.bottom < -40 || rect.top > window.innerHeight + 40) return;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx + Math.sin(now * 0.0007 + p.phase) * 0.12;
        p.y += p.vy;

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > 1 && distSq < 15000) {
            const dist = Math.sqrt(distSq);
            const force = (122 - dist) / 122;
            p.x += (dx / dist) * force * 0.9;
            p.y += (dy / dist) * force * 0.9;
          }
        }

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const twinkle = 0.65 + 0.35 * Math.sin(now * 0.002 + p.phase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${(p.alpha * twinkle).toFixed(3)})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 11000) {
            const lineAlpha = (1 - d2 / 11000) * 0.11;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(236, 138, 99, ${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }
    }

    particleRafId = requestAnimationFrame(tick);
  }

  function bindHeroMouseParallax() {
    if (prefersReducedMotion() || !hasFinePointer()) return;
    const hero = document.querySelector(".hero");
    if (!hero) return;
    const frame = hero.querySelector(".hero-portrait-frame");
    const ghost = hero.querySelector(".hero-ghost");

    hero.addEventListener(
      "pointermove",
      (e) => {
        const rect = hero.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        if (frame) {
          frame.style.setProperty("--px", `${(nx * -18).toFixed(1)}px`);
          frame.style.setProperty("--py", `${(ny * -10).toFixed(1)}px`);
        }
        if (ghost) {
          ghost.style.setProperty("--wx", `${(nx * 28).toFixed(1)}px`);
        }
      },
      { passive: true }
    );

    hero.addEventListener("pointerleave", () => {
      if (frame) {
        frame.style.setProperty("--px", "0px");
        frame.style.setProperty("--py", "0px");
      }
      if (ghost) {
        ghost.style.setProperty("--wx", "0px");
      }
    });
  }

  function updateScrollParallax() {
    if (prefersReducedMotion()) return;
    const y = window.scrollY || window.pageYOffset || 0;
    const vh = window.innerHeight || 800;

    const hero = document.querySelector(".hero");
    if (hero && y < vh * 1.35) {
      const frame = hero.querySelector(".hero-portrait-frame");
      const ghost = hero.querySelector(".hero-ghost");
      if (frame) frame.style.setProperty("--sy", `${(y * 0.1).toFixed(1)}px`);
      if (ghost) ghost.style.setProperty("--wy", `${(y * 0.22).toFixed(1)}px`);
    }

    const subHero = document.querySelector(".sub-hero");
    if (subHero && y < vh) {
      const bg = subHero.querySelector(".sub-hero-bg");
      const wm = subHero.querySelector(".sub-watermark");
      if (bg) bg.style.transform = `translate3d(0, ${(y * 0.24).toFixed(1)}px, 0) scale(1.06)`;
      if (wm) wm.style.setProperty("--wy", `${(y * 0.16).toFixed(1)}px`);
    }

    const spotlight = document.getElementById("campaign-spotlight");
    if (spotlight) {
      const bg = spotlight.querySelector(".spotlight-bg");
      if (bg) {
        const rect = spotlight.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < vh) {
          const progress = (vh - rect.top) / (vh + rect.height);
          const offset = (progress - 0.5) * 76;
          bg.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.12)`;
        }
      }
    }
  }

  function bindCardTiltAndGlow(root = document) {
    if (prefersReducedMotion() || !hasFinePointer()) return;
    const glowSelectors =
      ".chapter-card, .field-card, .agenda-card, .role-box, .archive-card, .social-card, .creed-card, .opinion-poster, .page-nav-card";
    const tiltSelectors =
      ".chapter-card, .field-card, .agenda-card, .role-box, .archive-card, .opinion-poster, .page-nav-card";

    root.querySelectorAll(glowSelectors).forEach((card) => {
      card.classList.add("fx-card");
      if (card.dataset.fxBound === "1") return;
      card.dataset.fxBound = "1";
      const shouldTilt = card.matches(tiltSelectors);

      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mx", `${x.toFixed(1)}px`);
        card.style.setProperty("--my", `${y.toFixed(1)}px`);

        if (shouldTilt) {
          const rx = ((y / Math.max(1, rect.height)) - 0.5) * -7;
          const ry = ((x / Math.max(1, rect.width)) - 0.5) * 8;
          card.classList.add("is-tilting");
          card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
        }
      });

      card.addEventListener("pointerleave", () => {
        if (shouldTilt) {
          card.classList.remove("is-tilting");
          card.style.transform = "";
        }
      });
    });
  }

  function bindMagneticElements(root = document) {
    if (prefersReducedMotion() || !hasFinePointer()) return;
    const selector = ".btn, .circle-btn, .lang-switch, .footer-social-btn, .step-circle";
    root.querySelectorAll(selector).forEach((el) => {
      if (el.dataset.magBound === "1") return;
      el.dataset.magBound = "1";

      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const dx = ((e.clientX - (rect.left + rect.width / 2)) / Math.max(1, rect.width)) * 11;
        const dy = ((e.clientY - (rect.top + rect.height / 2)) / Math.max(1, rect.height)) * 9;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px, 0)`;
      });

      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  function bindSmoothAccordion() {
    if (prefersReducedMotion()) return;
    document.querySelectorAll(".accordion details").forEach((details) => {
      if (details.dataset.accBound === "1") return;
      details.dataset.accBound = "1";
      const summary = details.querySelector("summary");
      const body = details.querySelector(".acc-body");
      if (!summary || !body || typeof details.animate !== "function") return;

      let anim = null;
      summary.addEventListener("click", (e) => {
        e.preventDefault();
        if (anim) anim.cancel();
        details.style.overflow = "hidden";

        if (details.open) {
          const startH = `${details.offsetHeight}px`;
          const endH = `${summary.offsetHeight}px`;
          anim = details.animate({ height: [startH, endH] }, { duration: 300, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
          anim.onfinish = () => {
            details.open = false;
            details.style.height = "";
            details.style.overflow = "";
            anim = null;
          };
          anim.oncancel = () => {
            details.style.height = "";
            details.style.overflow = "";
          };
        } else {
          const startH = `${details.offsetHeight}px`;
          details.open = true;
          const endH = `${details.offsetHeight}px`;
          anim = details.animate({ height: [startH, endH] }, { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
          anim.onfinish = () => {
            details.style.height = "";
            details.style.overflow = "";
            anim = null;
          };
          anim.oncancel = () => {
            details.style.height = "";
            details.style.overflow = "";
          };
        }
      });
    });
  }

  function setupStatCounters() {
    if (counterObserver) {
      counterObserver.disconnect();
      counterObserver = null;
    }
    const vals = document.querySelectorAll(".stat-val");
    if (!vals.length || prefersReducedMotion() || !("IntersectionObserver" in window)) return;

    const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
    const toEnDigits = (s) => s.replace(/[০-৯]/g, (d) => String(bnDigits.indexOf(d)));
    const toBnDigits = (s) => s.replace(/[0-9]/g, (d) => bnDigits[Number(d)]);

    function animateVal(el) {
      const raw = el.dataset.targetVal || el.textContent.trim();
      el.dataset.targetVal = raw;
      const isBn = /[০-৯]/.test(raw);
      const hasComma = raw.includes(",");
      const en = toEnDigits(raw);
      const match = en.match(/^([^\d]*)([\d,]+)(.*)$/);
      if (!match) return;

      const prefix = match[1];
      const target = parseInt(match[2].replace(/,/g, ""), 10);
      const suffix = match[3];
      if (!Number.isFinite(target) || target <= 0) return;

      const duration = 1350;
      const start = performance.now();

      function step(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = Math.round(target * eased);
        let formatted = hasComma ? current.toLocaleString("en-US") : String(current);
        if (isBn) formatted = toBnDigits(formatted);
        el.textContent = `${prefix}${formatted}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      }

      requestAnimationFrame(step);
    }

    counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateVal(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    vals.forEach((el) => counterObserver.observe(el));
  }

  function initCursorHalo() {
    if (cursorHaloBound || prefersReducedMotion() || !hasFinePointer()) return;
    cursorHaloBound = true;

    const halo = document.createElement("div");
    halo.className = "cursor-halo";
    halo.setAttribute("aria-hidden", "true");
    document.body.appendChild(halo);

    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;
    let raf = null;

    function loop() {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      const half = halo.offsetWidth / 2;
      halo.style.transform = `translate3d(${(cx - half).toFixed(1)}px, ${(cy - half).toFixed(1)}px, 0)`;
      if (Math.abs(tx - cx) > 0.35 || Math.abs(ty - cy) > 0.35) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = null;
      }
    }

    document.addEventListener(
      "pointermove",
      (e) => {
        tx = e.clientX;
        ty = e.clientY;
        halo.classList.add("is-active");
        const target = e.target;
        const isZoom = Boolean(target && target.closest && target.closest("[data-lightbox-src]"));
        const isInteractive = Boolean(
          target && target.closest && target.closest("a, button, summary, input, select, textarea, .chapter-card")
        );
        halo.classList.toggle("is-zoom", isZoom);
        halo.classList.toggle("is-hover", !isZoom && isInteractive);
        if (!raf) raf = requestAnimationFrame(loop);
      },
      { passive: true }
    );

    document.addEventListener("pointerleave", () => {
      halo.classList.remove("is-active");
    });
  }

  let lastScrollY = 0;
  function handleScroll() {
    const header = document.getElementById("site-header");
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) {
      header.classList.toggle("is-solid", y > 24);
      if (y > 160 && y > lastScrollY + 6) {
        header.classList.add("is-hidden");
      } else if (y < lastScrollY - 4 || y <= 160) {
        header.classList.remove("is-hidden");
      }
    }
    lastScrollY = y;
    revealVisibleFallback();
    updateTimelineFill();
    updateScrollProgress();
    updateScrollParallax();
  }

  function revealVisibleFallback() {
    const vh = window.innerHeight || 800;
    document
      .querySelectorAll(".reveal:not(.is-visible), .reveal-stagger:not(.is-visible), .reveal-media:not(.is-visible)")
      .forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh + 40 && rect.bottom > -40) {
          el.classList.add("is-visible");
          if (revealObserver) revealObserver.unobserve(el);
        }
      });
  }

  function onScrollEvent() {
    if (scrollRafId) return;
    scrollRafId = window.requestAnimationFrame(() => {
      scrollRafId = null;
      handleScroll();
    });
  }

  function renderAll() {
    stopOpinionAutoPlay();
    stopChroniclesAutoPlay();
    setLangAttributes(currentLang);
    ensureScrollProgress();
    const c = window.SITE_CONTENT[currentLang];
    const page = getPageKey();

    if (isInitialRender) {
      playIntroCurtain(c.brand);
      initCursorHalo();
    }

    renderHeader(c, page);
    renderMobileDock(c, page);

    if (page === "home") renderHomePage(c);
    else if (page === "about") renderAboutPage(c);
    else if (page === "silsila") renderSilsilaPage(c);
    else if (page === "campaign") renderCampaignPage(c);

    if (!isInitialRender) {
      const main = document.getElementById("page-main");
      if (main) {
        main.classList.remove("lang-transition");
        void main.offsetWidth;
        main.classList.add("lang-transition");
      }
    }

    renderFooter(c, page);
    setupScrollReveal();
    initHeroParticles();
    bindHeroMouseParallax();
    bindCardTiltAndGlow(document);
    bindMagneticElements(document);
    setupStatCounters();
    handleScroll();
    isInitialRender = false;
  }

  window.addEventListener("scroll", onScrollEvent, { passive: true });
  window.addEventListener("DOMContentLoaded", () => {
    renderAll();
    if (window.location.hash && window.location.hash.length > 1) {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: "smooth" }), 60);
      }
    }
  });
})();
