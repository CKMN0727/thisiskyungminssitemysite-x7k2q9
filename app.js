// 화면을 그리는 코드입니다. 내용 수정은 data.js 에서 하세요.
function renderSite(SITE, PROJECTS) {
  clearInterval(window.__slideTimer);
  const page = document.body.dataset.page;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  document.documentElement.style.setProperty("--main", SITE.mainColor);
  if (window.applyTextStyle) applyTextStyle(SITE.textStyle);

  // 이미지가 아직 없을 때 보여줄 어두운 자리표시
  window.imgFallback = function (img) {
    img.onerror = null;
    const name = img.getAttribute("src");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="100%" height="100%" fill="#161616"/><text x="50%" y="50%" fill="#555" font-family="Arial" font-size="20" text-anchor="middle">${name}</text></svg>`;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };
  const img = (src, alt = "", style = "") => `<img src="${esc(src || "images/(사진 없음)")}" alt="${esc(alt)}" loading="lazy" onerror="imgFallback(this)"${style ? ` style="${style}"` : ""}>`;
  // 대표 사진 위치: coverPos {x, y (0~100%), zoom (1~)} → 보이는 부분과 확대
  const posStyle = (c) => {
    if (!c) return "";
    const x = +c.x >= 0 ? +c.x : 50, y = +c.y >= 0 ? +c.y : 50, z = +c.zoom > 1 ? +c.zoom : 1;
    return `object-position:${x}% ${y}%` + (z > 1 ? `;transform:scale(${z});transform-origin:${x}% ${y}%` : "");
  };
  const footer = SITE.contact && SITE.contact.footer ? `<footer class="site-footer">${esc(SITE.contact.footer)}</footer>` : "";

  // 헤더 (화면 위에 고정, 첫 화면 사진 위에서는 투명)
  const links = [["index.html#work", "PROJECTS", "projects"], ["about.html", "ABOUT", "about"], ["contact.html", "CONTACT", "contact"]];
  $("#header").innerHTML = `
    <header class="header">
      <a class="logo" href="index.html"><b>${esc(SITE.logoBold)}</b> <span>${esc(SITE.logoLight)}</span></a>
      <button class="menu-btn" aria-label="메뉴">☰</button>
      <nav class="nav">${links.map(([h, t, p]) =>
        `<a href="${h}" class="${p === page || (page === "project" && p === "projects") ? "active" : ""}">${t}</a>`).join("")}</nav>
    </header>`;
  const nav = $(".nav"), menuBtn = $(".menu-btn");
  menuBtn.onclick = () => { const o = nav.classList.toggle("open"); menuBtn.textContent = o ? "✕" : "☰"; document.body.classList.toggle("menu-open", o); };
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); menuBtn.textContent = "☰"; document.body.classList.remove("menu-open"); }));

  const main = $("#main");
  document.body.classList.remove("has-hero");

  if (page === "projects") {
    document.title = SITE.siteName;
    // 첫 화면 슬라이드 (편집 페이지의 '첫 화면 슬라이드'에서 설정)
    // hero.images 가 비어 있으면 각 프로젝트의 대표 사진(없으면 첫 상세 사진)을 최대 10장 자동으로 사용
    const H = SITE.hero || {};
    let slides = [];
    if (H.show !== false) {
      const picked = (H.images || []).filter((it) => it && it.src);
      if (picked.length) {
        slides = picked.map((it) => ({ src: it.src, p: PROJECTS.find((p) => p.id === it.project), pos: { x: it.x, y: it.y } }));
      } else {
        const seen = new Set();
        slides = PROJECTS.map((p) => ({ p, src: p.cover || (p.images || [])[0], pos: p.coverPos }))
          .filter((s) => s.src && !seen.has(s.src) && seen.add(s.src)).slice(0, 10);
      }
    }
    const hero = slides.length ? `
      <section class="hero">
        ${slides.map((s, i) => {
          const tag = s.p ? "a" : "div";
          return `
          <${tag} class="slide${i === 0 ? " on" : ""}"${s.p ? ` href="project.html?id=${encodeURIComponent(s.p.id)}"` : ""}>
            <img src="${esc(s.src)}" alt="${esc(s.p ? s.p.title : "")}" style="${posStyle(s.pos)}" onerror="heroFail(this)">
            ${s.p && H.showTitle !== false ? `<span class="slide-title">${esc(s.p.title)}</span>` : ""}
          </${tag}>`;
        }).join("")}
        <div class="hero-count"></div>
        <a class="hero-down" href="#work" aria-label="프로젝트 목록으로">
          <span class="hero-down-label">SCROLL</span>
          <svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true"><path d="M1 1.5 14 14 27 1.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>
        </a>
      </section>` : "";
    main.innerHTML = `
      ${hero}
      <section class="work" id="work">
        <div class="filters">${[SITE.allLabel || "ALL", ...SITE.categories].map((c, i) =>
          `<button data-cat="${esc(c)}" class="${i === 0 ? "active" : ""}">${esc(c)}</button>`).join("")}</div>
        <div class="grid">${PROJECTS.map((p) => `
          <a class="card" data-cat="${esc(p.category)}" href="project.html?id=${encodeURIComponent(p.id)}">
            <div class="card-img">${img(p.cover, p.title, posStyle(p.coverPos))}</div>
            <div class="card-cat">${esc(p.category || "")}</div>
            <div class="card-title">${esc(p.title)}</div>
          </a>`).join("")}</div>
      </section>
      ${footer}`;
    main.querySelectorAll(".filters button").forEach((btn, i) => {
      btn.onclick = () => {
        main.querySelectorAll(".filters button").forEach((b) => b.classList.toggle("active", b === btn));
        main.querySelectorAll(".card").forEach((c) =>
          c.classList.toggle("hide", i !== 0 && c.dataset.cat !== btn.dataset.cat));
      };
    });

    if (slides.length) {
      document.body.classList.add("has-hero");
      let k = 0;
      const all = () => [...main.querySelectorAll(".hero .slide")];
      const count = () => { const s = all(); const c = main.querySelector(".hero-count"); if (c) c.textContent = s.length > 1 ? `${k + 1} / ${s.length}` : ""; };
      const show = (n) => { const s = all(); if (!s.length) return; s.forEach((el) => el.classList.remove("on")); k = (n + s.length) % s.length; s[k].classList.add("on"); count(); };
      // 사진 파일이 없으면 그 장면은 빼요
      window.heroFail = (im) => {
        const slide = im.closest(".slide"); const wasOn = slide.classList.contains("on"); slide.remove();
        if (!all().length) { const h = main.querySelector(".hero"); if (h) h.remove(); document.body.classList.remove("has-hero"); clearInterval(window.__slideTimer); return; }
        show(wasOn ? k : Math.min(k, all().length - 1));
      };
      count();
      window.__slideTimer = setInterval(() => show(k + 1), Math.max(1, +H.interval || 4.5) * 1000);
    }
  }

  if (page === "project") {
    const id = new URLSearchParams(location.search).get("id");
    const idx = Math.max(0, PROJECTS.findIndex((x) => x.id === id));
    const p = PROJECTS[idx];
    const prev = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
    const next = PROJECTS[(idx + 1) % PROJECTS.length];
    document.title = `${p.title} | ${SITE.siteName}`;
    const heroSrc = p.cover || (p.images || [])[0];
    const photos = (p.images || []).filter(Boolean);
    const info = p.info || [];
    main.innerHTML = `
      <section class="detail">
        ${heroSrc ? `<div class="detail-hero">${img(heroSrc, p.title, posStyle(p.coverPos))}</div>` : ""}
        <div class="detail-head">
          <div class="detail-cat">${esc([p.category, p.id].filter(Boolean).join("  ·  "))}</div>
          <h1>${esc(p.title)}</h1>
        </div>
        ${(p.description || []).length ? `<div class="desc">${p.description.map((t) => `<p>${esc(t)}</p>`).join("")}</div>` : ""}
        ${photos.length ? `<div class="thumbs">${photos.map((s, i) => {
          // 썸네일은 정사각형으로 잘라서 보여요. 편집 페이지에서 정한 사진 위치(imageCrop의 x, y, zoom)가 있으면 그 부분이 보여요.
          const c = (p.imageCrop || {})[s];
          return `<button class="thumb" data-i="${i}" aria-label="사진 ${i + 1} 크게 보기">${img(s, p.title, posStyle(c))}</button>`;
        }).join("")}</div>` : ""}
        ${info.length ? `<dl class="facts">${info.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
        <nav class="detail-nav">
          <a href="project.html?id=${encodeURIComponent(prev.id)}"><small>PREV</small>${esc(prev.title)}</a>
          <a class="back" href="index.html#work">ALL PROJECTS</a>
          <a href="project.html?id=${encodeURIComponent(next.id)}"><small>NEXT</small>${esc(next.title)}</a>
        </nav>
      </section>
      ${footer}
      <div class="lightbox" hidden>
        <button class="lb-close" aria-label="닫기">✕</button>
        <button class="lb-prev" aria-label="이전 사진">‹</button>
        <figure class="lb-stage"><img alt=""></figure>
        <button class="lb-next" aria-label="다음 사진">›</button>
        <div class="lb-count"></div>
      </div>`;

    // 썸네일을 누르면 검은 화면에 크게 보여요 (← → 키, 좌우로 밀기, Esc 로 닫기)
    const lb = main.querySelector(".lightbox"), lbImg = lb.querySelector("img");
    let cur = 0;
    const lbShow = (n) => {
      cur = (n + photos.length) % photos.length;
      lbImg.onerror = () => imgFallback(lbImg);
      lbImg.src = photos[cur];
      lbImg.alt = `${p.title} ${cur + 1}`;
      lb.querySelector(".lb-count").textContent = `${cur + 1} / ${photos.length}`;
      lb.classList.toggle("single", photos.length < 2);
    };
    const lbOpen = (n) => { lbShow(n); lb.hidden = false; document.body.classList.add("lb-open"); };
    const lbClose = () => { lb.hidden = true; document.body.classList.remove("lb-open"); };
    main.querySelectorAll(".thumbs .thumb").forEach((b) => b.onclick = () => lbOpen(+b.dataset.i));
    lb.querySelector(".lb-close").onclick = lbClose;
    lb.querySelector(".lb-prev").onclick = () => lbShow(cur - 1);
    lb.querySelector(".lb-next").onclick = () => lbShow(cur + 1);
    lb.onclick = (e) => { if (e.target === lb || e.target.classList.contains("lb-stage")) lbClose(); };
    let sx = null;
    lb.ontouchstart = (e) => { sx = e.touches[0].clientX; };
    lb.ontouchend = (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 40) lbShow(cur + (dx < 0 ? 1 : -1));
    };
    window.onkeydown = (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") lbClose();
      if (e.key === "ArrowLeft") lbShow(cur - 1);
      if (e.key === "ArrowRight") lbShow(cur + 1);
    };
  } else {
    window.onkeydown = null;
    document.body.classList.remove("lb-open");
  }

  if (page === "about") {
    const a = SITE.about;
    document.title = `About | ${SITE.siteName}`;
    const pos = a.photoPos || "left";
    // "수상명 ㅣ 주최기관" 또는 "내용 (부가 설명)" → 두 줄로: 내용 / 작은 회색 글씨
    const cvText = (t, sub) => {
      t = String(t || "").trim();
      let main = t, meta = String(sub || "").trim();
      if (!meta) {
        const m = t.match(/^(.*?)\s*[ㅣ|｜]\s*(.+)$/) || t.match(/^(.*\S)\s*\(([^()]+)\)$/);
        if (m) { main = m[1]; meta = m[2]; }
      }
      return `<span class="cv-text"><span class="cv-main">${esc(main)}</span>${meta ? `<span class="cv-meta">${esc(meta)}</span>` : ""}</span>`;
    };
    const dots = (n) => `<span class="dots">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
    const profile = pos === "none" ? "" : `
      <aside class="about-side">
        ${img(a.image, a.name || a.title)}
        <div class="about-name">
          ${a.name ? `<b>${esc(a.name)}</b>` : ""}${a.nameEn ? `<span>${esc(a.nameEn)}</span>` : ""}
          ${a.role ? `<small>${esc(a.role)}</small>` : ""}
        </div>
      </aside>`;
    const body = `
      <div class="about-body">
        <h1>${esc(a.title)}</h1>
        ${pos === "none" && (a.name || a.role) ? `<div class="about-name inline"><b>${esc(a.name || "")}</b><span>${esc(a.nameEn || "")}</span><small>${esc(a.role || "")}</small></div>` : ""}
        ${(a.intro || []).length ? `<div class="about-intro">${a.intro.map((t) => `<p>${esc(t)}</p>`).join("")}</div>` : ""}
        ${(a.sections || []).map((s) => `
          <div class="cv-sec">
            <h2>${esc(s.title)}</h2>
            <ul>${(s.items || []).map((it) => `<li><span class="cv-date">${esc(it.date)}</span>${cvText(it.text, it.sub)}</li>`).join("")}</ul>
          </div>`).join("")}
        ${(a.skills || []).length ? `
          <div class="cv-sec">
            <h2>Skills</h2>
            <div class="skills">${a.skills.map((g) => `
              <div class="skill-group"><h3>${esc(g.group)}</h3>
                ${(g.items || []).map((it) => `<div class="skill"><span>${esc(it.name)}</span>${dots(+it.level || 0)}</div>`).join("")}
              </div>`).join("")}</div>
          </div>` : ""}
        ${(a.paragraphs || []).map((t) => `<p class="pre">${esc(t)}</p>`).join("")}
      </div>`;
    main.innerHTML = `<section class="about about-${pos}">${pos === "right" ? body + profile : profile + body}</section>${footer}`;
  }

  if (page === "contact") {
    const c = SITE.contact;
    document.title = `Contact | ${SITE.siteName}`;
    const handle = String(c.instagram || "").trim().replace(/^@/, "");
    const imgs = (c.images || []).filter(Boolean);
    const rows = [
      c.address && `<dt>ADDRESS</dt><dd>${esc(c.address)}</dd>`,
      c.email && `<dt>EMAIL</dt><dd><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></dd>`,
      handle && `<dt>INSTAGRAM</dt><dd><a href="https://instagram.com/${encodeURIComponent(handle)}" target="_blank" rel="noopener">@${esc(handle)}</a></dd>`,
      c.tel && `<dt>TEL</dt><dd>${esc(c.tel)}</dd>`
    ].filter(Boolean).join("");
    main.innerHTML = `
      <section class="contact">
        <div class="contact__info">
          <h1>${esc(c.title || "CONTACT")}</h1>
          <dl class="contact__list">${rows}</dl>
          ${c.cv ? `<a class="contact__cv" href="${esc(c.cv)}" download>${esc(c.cvLabel || "DOWNLOAD CV ↓")}</a>` : ""}
          ${c.quote ? `<p class="contact__quote">${esc(c.quote)}</p>` : ""}
        </div>
        <figure class="contact__image">${(imgs.length ? imgs : ["images/contact.jpg"]).map((s, i) =>
          img(s, "대표 렌더링 이미지").replace("<img ", `<img class="${i === 0 ? "on" : ""}" `)).join("")}</figure>
      </section>
      ${footer}`;
    // 사진이 2장 이상이면 몇 초마다 부드럽게 바뀌어요
    const slides = main.querySelectorAll(".contact__image img");
    if (slides.length > 1) {
      let k = 0;
      window.__slideTimer = setInterval(() => {
        slides[k].classList.remove("on");
        k = (k + 1) % slides.length;
        slides[k].classList.add("on");
      }, Math.max(1, +c.interval || 3) * 1000);
    }
  }

  // 첫 화면 사진을 지나 스크롤하면 헤더 배경이 검게 바뀌어요
  window.onscroll = () => {
    const h = document.querySelector(".hero");
    document.body.classList.toggle("scrolled", !h || window.scrollY > h.offsetHeight - 80);
    document.body.classList.toggle("moved", window.scrollY > 60); // 조금이라도 내리면 SCROLL 화살표가 사라져요
  };
  window.onscroll();
}

renderSite(SITE, PROJECTS);

// admin.html 미리보기 창 안에서 열렸을 때: 저장 전 내용을 받아서 바로 다시 그려요
if (window.parent !== window) {
  window.addEventListener("message", (e) => {
    const d = e.data;
    if (d && d.type === "site-preview" && d.S && d.P) renderSite(d.S, d.P);
  });
  window.parent.postMessage({ type: "site-ready", page: document.body.dataset.page }, "*");
}
