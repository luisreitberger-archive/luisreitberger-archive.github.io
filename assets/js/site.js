/* Luis Reitberger Archive: shared header, footer, loader, sound, and page builders. */
(function () {
  "use strict";
  var doc = document.documentElement;
  var root = doc.getAttribute("data-root") || "";
  var page = doc.getAttribute("data-page") || "";
  var projects = window.LR_PROJECTS || [];
  var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtDate(iso) {
    var p = String(iso).split("-");
    return parseInt(p[2], 10) + " " + months[parseInt(p[1], 10) - 1] + " " + p[0];
  }
  function img(slug, n) {
    return root + "assets/img/" + slug.replace("placeholder", "project") + "-" + String(n).padStart(2, "0") + ".svg";
  }
  function href(p) { return root + "projects/" + p.slug + ".html"; }

  /* ---------- header ---------- */
  var tabs = [
    ["index", "Index", "index.html"],
    ["archive", "Archive", "archive.html"],
    ["about", "About", "about.html"],
    ["contact", "Contact", "contact.html"]
  ];
  var header = document.getElementById("site-header");
  if (header) {
    var t = '<a class="skip" href="#main">Skip to content</a><nav class="glassbar" aria-label="Main">';
    tabs.forEach(function (tab) {
      var mark = tab[0] === "index" ? '<img src="' + root + 'assets/img/mark.svg" alt="">' : "";
      t += '<a class="tab' + (mark ? " tab--mark" : "") + '" href="' + root + tab[2] + '"' + (page === tab[0] ? ' aria-current="page"' : "") + ">" + mark + tab[1] + "</a>";
    });
    t += "</nav>";
    var crumbs = [];
    try { crumbs = JSON.parse(doc.getAttribute("data-crumbs") || "[]"); } catch (e) {}
    t += '<div class="subnav"><div class="subnav-inner"><nav class="crumbs" aria-label="Breadcrumb">';
    t += '<a href="' + root + 'index.html">Luis Reitberger Archive</a>';
    crumbs.forEach(function (c, i) {
      t += '<span aria-hidden="true">&rsaquo;</span>';
      t += c[1] && i < crumbs.length - 1 ? '<a href="' + root + c[1] + '">' + esc(c[0]) + "</a>" : '<span aria-current="page">' + esc(c[0]) + "</span>";
    });
    t += '</nav><span class="stamp">Last updated ' + fmtDate(window.LR_UPDATED || "2026-12-20") + "</span></div></div>";
    header.innerHTML = t;
  }

  /* ---------- footer ---------- */
  var footer = document.getElementById("site-footer");
  if (footer) {
    var year = new Date().getFullYear();
    footer.innerHTML =
      '<form class="search" role="search" action="' + root + 'archive.html" method="get">' +
      '<label class="sr-only" for="q">Search the archive</label>' +
      '<input id="q" name="q" type="search" autocomplete="off">' +
      '<button class="btn" type="submit">Search</button></form>' +
      '<div class="links"><a href="' + root + 'archive.html">Site Map</a> | <a href="' + root + 'contact.html">Contact</a> | <a href="' + root + 'imprint.html">Imprint &amp; Privacy</a></div>' +
      "<p>Copyright &copy; " + year + " Luis Reitberger. All rights reserved.</p>" +
      '<div class="badges">' +
      '<a class="badge" href="' + root + 'index.html"><b>LR</b><span>LUIS<br>REITBERGER<br>ARCHIVE</span></a>' +
      '<span class="badge badge--glass"><b>&#9679;</b><span>BEST VIEWED<br>ANYWHERE</span></span>' +
      '<span class="badge badge--orange"><b>&#9650;</b><span>MADE<br>BY HAND<br>IN 2026</span></span>' +
      '<a class="badge" href="https://pages.github.com/" rel="noopener"><b>GH</b><span>HOSTED ON<br>GITHUB<br>PAGES</span></a>' +
      "</div>" +
      '<button class="sound" type="button" aria-pressed="false">Sound: Off</button>';
  }

  /* ---------- sound (off by default, remembered) ---------- */
  var soundBtn = document.querySelector(".sound");
  var audio = null;
  var soundOn = false;
  try { soundOn = localStorage.getItem("lr-sound") === "on"; } catch (e) {}
  function paintSound() {
    if (!soundBtn) return;
    soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
    soundBtn.textContent = "Sound: " + (soundOn ? "On" : "Off");
  }
  function click(freq) {
    if (!soundOn) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = "sine"; o.frequency.value = freq || 1800;
      g.gain.setValueAtTime(0.06, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.06);
      o.connect(g); g.connect(audio.destination);
      o.start(); o.stop(audio.currentTime + 0.07);
    } catch (e) {}
  }
  if (soundBtn) {
    paintSound();
    soundBtn.addEventListener("click", function () {
      soundOn = !soundOn;
      try { localStorage.setItem("lr-sound", soundOn ? "on" : "off"); } catch (e) {}
      paintSound();
      click(1200);
    });
  }
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest(".tab, .btn, .segments a, .thumbs button");
    if (el) click();
  });

  /* ---------- brand loader: first visit only, under 1 s ---------- */
  if (doc.classList.contains("lr-intro")) {
    var loader = document.createElement("div");
    loader.className = "loader";
    loader.setAttribute("role", "status");
    loader.innerHTML = '<div class="loader-card"><div class="loader-mark" aria-hidden="true">LR</div>' +
      '<div class="loader-name">Luis Reitberger Archive</div>' +
      '<div class="loader-track" aria-hidden="true"><div class="loader-fill"></div></div>' +
      '<span class="sr-only">Loading</span></div>';
    document.body.appendChild(loader);
    doc.classList.remove("lr-intro");
    try { localStorage.setItem("lr-visited", "1"); } catch (e) {}
    var done = function () {
      loader.classList.add("is-done");
      setTimeout(function () { loader.remove(); }, 400);
    };
    setTimeout(done, reduceMotion ? 0 : 850);
    loader.addEventListener("click", done);
  }

  /* ---------- index ---------- */
  var hero = document.getElementById("hero-cells");
  if (hero) {
    var cells = "";
    projects.slice(0, 3).forEach(function (p, i) {
      if (i === 0) {
        cells += '<a class="hero-cell" href="' + href(p) + '" style="grid-row: span 2">';
      } else {
        cells += '<a class="hero-cell" href="' + href(p) + '">';
      }
      cells += '<div class="ph"><img src="' + img(p.slug, 1) + '" alt=""></div>' +
        '<span class="lens small tag">' + (i === 0 ? '<span class="dot dot--new" aria-hidden="true"></span>New &middot; ' : "") + esc(p.year) + "</span>" +
        '<div class="cap"><span class="lens">' + esc(p.title) + "</span></div></a>";
    });
    hero.outerHTML = cells;
  }
  var news = document.getElementById("news-item");
  if (news && projects[0]) {
    news.innerHTML = '<a href="' + href(projects[0]) + '">' + esc(projects[0].title) + "</a>&nbsp;added to the archive.";
    var when = document.getElementById("news-when");
    if (when) when.textContent = fmtDate(projects[0].added);
  }
  var cards = document.getElementById("cards");
  if (cards) {
    var c = "";
    projects.slice(0, 3).forEach(function (p) {
      c += '<a class="box card" href="' + href(p) + '"><span class="display display-s">' + esc(p.title) + "</span>" +
        '<div class="ph"><img src="' + img(p.slug, 2) + '" alt=""></div><p>' + esc(p.summary) + "</p></a>";
    });
    c += '<a class="box card" href="' + root + 'archive.html"><span class="display display-s">The whole archive.</span>' +
      '<div class="ph"><img src="' + root + 'assets/img/studio.svg" alt=""></div><p>Every project, newest first. ' + projects.length + " entries so far.</p></a>";
    cards.innerHTML = c;
  }
  var list = document.getElementById("project-list");
  if (list) {
    list.innerHTML = projects.map(function (p) {
      return '<p class="entry"><a href="' + href(p) + '">' + esc(p.title) + "</a>. " + esc(p.summary) + "</p>";
    }).join("");
  }
  var glance = document.getElementById("glance");
  if (glance) {
    document.getElementById("glance-count").textContent = String(projects.length).padStart(2, "0");
    glance.innerHTML = projects.map(function (p, i) {
      var dot = i === 0 ? "dot--new" : "dot--quiet";
      return '<div class="row"><span class="dot ' + dot + '" aria-hidden="true"></span><a class="n" href="' + href(p) + '">' + esc(p.title) + '</a><span class="meta">' + (i === 0 ? "New" : esc(p.year)) + "</span></div>";
    }).join("");
  }

  /* ---------- archive ---------- */
  var tiles = document.getElementById("tiles");
  var rows = document.getElementById("rows");
  if (tiles || rows) {
    var q = (new URLSearchParams(location.search).get("q") || "").trim();
    var ql = q.toLowerCase();
    var shown = projects.filter(function (p) {
      return !ql || (p.title + " " + p.summary + " " + p.kind + " " + p.year).toLowerCase().indexOf(ql) > -1;
    });
    var status = document.getElementById("archive-status");
    if (status) {
      status.textContent = q ? shown.length + " result" + (shown.length === 1 ? "" : "s") + " for \u201C" + q + "\u201D" : projects.length + " projects";
    }
    var input = document.getElementById("q");
    if (input && q) input.value = q;
    if (tiles) {
      tiles.innerHTML = shown.map(function (p) {
        return '<a class="tile" href="' + href(p) + '"><div class="ph"><img src="' + img(p.slug, 1) + '" alt=""></div>' +
          '<div class="cap"><span class="display display-s">' + esc(p.title) + "</span><p>" + esc(p.year) + " &middot; " + esc(p.kind) + "</p></div></a>";
      }).join("") || '<div class="empty">Nothing in the archive matches that yet.</div>';
    }
    if (rows) {
      rows.innerHTML = shown.map(function (p) {
        return '<tr><td class="num">' + esc(p.no) + '</td><td><a href="' + href(p) + '">' + esc(p.title) + "</a></td>" +
          "<td>" + esc(p.year) + '</td><td class="hide-s">' + esc(p.kind) + "</td></tr>";
      }).join("");
    }
  }

  var views = document.getElementById("views");
  if (views) {
    var setView = function (v) {
      views.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-view") === v ? "true" : "false"); });
      document.getElementById("view-grid").hidden = v !== "grid";
      document.getElementById("view-list").hidden = v !== "list";
      try { localStorage.setItem("lr-view", v); } catch (e) {}
    };
    views.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) setView(b.getAttribute("data-view"));
    });
    var saved = "grid";
    try { saved = localStorage.getItem("lr-view") || "grid"; } catch (e) {}
    setView(saved === "list" ? "list" : "grid");
  }

  /* ---------- project page: section switch follows the scroll ---------- */
  var segLinks = document.querySelectorAll(".seg a[href^='#']");
  if (segLinks.length && "IntersectionObserver" in window) {
    var mark = function (id) {
      segLinks.forEach(function (a) { a.setAttribute("aria-current", a.getAttribute("href") === "#" + id ? "true" : "false"); });
    };
    mark(segLinks[0].getAttribute("href").slice(1));
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) mark(en.target.id); });
    }, { rootMargin: "-40% 0px -55% 0px" });
    segLinks.forEach(function (a) { var t = document.getElementById(a.getAttribute("href").slice(1)); if (t) io.observe(t); });
  }

  /* ---------- project page: numbered viewer + pager ---------- */
  var viewer = document.querySelector("[data-viewer]");
  if (viewer) {
    var slug = viewer.getAttribute("data-viewer");
    var proj = projects.filter(function (p) { return p.slug === slug; })[0];
    var total = proj ? proj.images : 1;
    var cur = 1;
    var stage = viewer.querySelector(".viewer-stage img");
    var count = viewer.querySelector(".viewer-count");
    var cap = viewer.querySelector(".viewer-caption");
    var thumbs = viewer.querySelector(".thumbs");
    var th = "";
    for (var i = 1; i <= total; i++) {
      th += '<button type="button" data-n="' + i + '" aria-label="Image ' + i + " of " + total + '"><img src="' + img(slug, i) + '" alt=""></button>';
    }
    thumbs.innerHTML = th;
    var show = function (n) {
      cur = (n - 1 + total) % total + 1;
      stage.src = img(slug, cur);
      stage.alt = "Image " + cur + " of " + total;
      count.textContent = String(cur).padStart(2, "0") + " / " + String(total).padStart(2, "0");
      cap.textContent = "Caption for image " + String(cur).padStart(2, "0") + ". Material, technique or context goes here.";
      thumbs.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-current", b.getAttribute("data-n") === String(cur) ? "true" : "false");
      });
    };
    viewer.querySelector("[data-prev]").addEventListener("click", function () { show(cur - 1); });
    viewer.querySelector("[data-next]").addEventListener("click", function () { show(cur + 1); });
    thumbs.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) show(parseInt(b.getAttribute("data-n"), 10));
    });
    viewer.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { show(cur - 1); e.preventDefault(); }
      if (e.key === "ArrowRight") { show(cur + 1); e.preventDefault(); }
    });
    show(1);

    var idx = projects.indexOf(proj);
    var prev = document.getElementById("pager-prev");
    var next = document.getElementById("pager-next");
    // archive is newest first: "next" goes to the older project, wrapping around
    var older = projects[(idx + 1) % projects.length];
    var newer = projects[(idx - 1 + projects.length) % projects.length];
    if (prev && newer) { prev.href = href(newer); prev.textContent = "\u2039 " + newer.title; }
    if (next && older) { next.href = href(older); next.textContent = older.title + " \u203A"; }
  }
})();
