/* Luis Reitberger Archive: shared header, footer, loader, sound, and page builders. */
(function () {
  "use strict";
  var doc = document.documentElement;
  var root = doc.getAttribute("data-root") || "";
  var page = doc.getAttribute("data-page") || "";
  var sub = doc.getAttribute("data-sub") || "";
  var projects = window.LR_PROJECTS || [];
  var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtDate(iso) {
    var p = String(iso).split("-");
    return months[parseInt(p[1], 10) - 1] + " " + parseInt(p[2], 10) + ", " + p[0];
  }
  function img(slug, n) {
    return root + "assets/img/" + slug.replace("placeholder", "project") + "-" + String(n).padStart(2, "0") + ".svg";
  }
  function href(p) { return root + "projects/" + p.slug + ".html"; }

  /* ---------- header: tabs + sub-navigation ---------- */
  var tabs = [
    ["index", "LR", "index.html"],
    ["archive", "Archive", "archive.html"],
    ["projects", "Projects", projects[0] ? "projects/" + projects[0].slug + ".html" : "archive.html"],
    ["about", "About", "about.html"],
    ["contact", "Contact", "contact.html"]
  ];
  var subs = [["latest", "Latest", "index.html#latest"]];
  projects.slice(0, 5).forEach(function (p) { subs.push([p.slug, "No. " + p.no, "projects/" + p.slug + ".html"]); });
  subs.push(["all", "All Projects", "archive.html"], ["cv", "CV", "about.html#experience"], ["imprint", "Imprint", "imprint.html"]);

  var header = document.getElementById("site-header");
  if (header) {
    var t = '<a class="skip" href="#main">Skip to content</a><nav class="tabbar" aria-label="Main">';
    tabs.forEach(function (tab, i) {
      t += '<a class="tab' + (i === 0 ? " tab--mark" : "") + '" href="' + root + tab[2] + '"' +
        (i === 0 ? ' aria-label="Luis Reitberger Archive, home"' : "") +
        (page === tab[0] ? ' aria-current="page"' : "") + ">" + tab[1] + "</a>";
    });
    t += '</nav><nav class="subnav" aria-label="Sections"><div class="subnav-inner">';
    subs.forEach(function (s) {
      t += '<a href="' + root + s[2] + '"' + (sub === s[0] ? ' aria-current="page"' : "") + ">" + esc(s[1]) + "</a>";
    });
    t += "</div></nav>";
    header.innerHTML = t;
  }

  /* ---------- breadcrumb trail above the footer ---------- */
  var crumbs = [];
  try { crumbs = JSON.parse(doc.getAttribute("data-crumbs") || "[]"); } catch (e) {}
  var trail = document.getElementById("trail");
  if (trail && crumbs.length) {
    var tr = '<a href="' + root + 'index.html">Home</a>';
    crumbs.forEach(function (c, i) {
      tr += '<span aria-hidden="true">&gt;</span>';
      tr += c[1] && i < crumbs.length - 1 ? '<a href="' + root + c[1] + '">' + esc(c[0]) + "</a>" : '<span aria-current="page">' + esc(c[0]) + "</span>";
    });
    trail.innerHTML = tr;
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
      '<div class="links"><a href="' + root + 'archive.html">Site Map</a> | <a href="' + root + 'archive.html">Search Tips</a> | <a href="' + root + 'contact.html">Contact</a></div>' +
      '<div class="gap"><a href="' + root + 'contact.html">Contact Us</a> | <a href="' + root + 'imprint.html#privacy">Privacy Notice</a> | <a href="' + root + 'imprint.html">Imprint</a></div>' +
      "<p>Copyright &copy; " + year + ' Luis Reitberger. <a href="' + root + 'imprint.html">All rights reserved.</a></p>' +
      '<div class="badges">' +
      '<a class="badge" href="' + root + 'index.html"><b>LR</b><span>LUIS<br>REITBERGER<br>ARCHIVE</span></a>' +
      '<span class="badge badge--blue"><b>&#9679;</b><span>BEST VIEWED<br>ANYWHERE</span></span>' +
      '<a class="badge" href="https://pages.github.com/" rel="noopener"><b>GH</b><span>HOSTED ON<br>GITHUB</span></a>' +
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
    var el = e.target.closest && e.target.closest(".tab, .btn, .seg a, .seg button, .thumbs button");
    if (el) click();
  });

  /* ---------- loader: first visit only, under 1 s ---------- */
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
      cells += '<a class="hero-cell' + (i === 0 ? " hero-cell--tall" : "") + '" href="' + href(p) + '"' + (i === 0 ? ' style="grid-row: span 2"' : "") + ">" +
        '<span class="title">' + esc(p.title) + "</span>" +
        '<div class="ph"><img src="' + img(p.slug, 1) + '" alt=""></div>' +
        '<span class="cap">' + esc(p.year) + " &middot; " + esc(p.kind) + "</span></a>";
    });
    hero.outerHTML = cells;
  }
  var news = document.getElementById("news-item");
  if (news && projects[0]) {
    news.innerHTML = '<a href="' + href(projects[0]) + '">' + esc(projects[0].title) + " added to the Archive.</a>";
    var when = document.getElementById("news-when");
    if (when) when.textContent = fmtDate(projects[0].added);
  }
  var cards = document.getElementById("cards");
  if (cards) {
    var c = "";
    projects.slice(0, 3).forEach(function (p, i) {
      c += '<a class="box card" href="' + href(p) + '"><span class="title">' + esc(p.title.replace("Placeholder ", "")) + "</span>" +
        '<div class="body"><p>' + esc(p.summary) + '</p><div class="ph"><img src="' + img(p.slug, 2 + i) + '" alt=""></div></div></a>';
    });
    c += '<a class="box card" href="' + root + 'archive.html"><span class="title">The Archive.</span>' +
      '<div class="body"><p>Every project, newest first. ' + projects.length + ' entries so far.</p><div class="ph"><img src="' + root + 'assets/img/studio.svg" alt=""></div></div></a>';
    cards.innerHTML = c;
  }
  var list = document.getElementById("project-list");
  if (list) {
    list.innerHTML = projects.map(function (p) {
      return '<p class="entry"><a href="' + href(p) + '">' + esc(p.title) + "</a>. " + esc(p.summary) + "</p>";
    }).join("");
  }
  var dl = document.getElementById("latest-rows");
  if (dl) {
    dl.innerHTML = projects.map(function (p) {
      return '<div class="dl-row"><a href="' + href(p) + '">' + esc(p.title.replace("Placeholder ", "")) + '</a><span class="meta">&mdash; ' + esc(p.year) + "</span></div>";
    }).join("") + '<div class="dl-row"><a href="' + root + 'archive.html">More projects</a></div>';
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
        return '<a class="tile" href="' + href(p) + '"><span class="title">' + esc(p.title) + "</span>" +
          '<div class="ph"><img src="' + img(p.slug, 1) + '" alt=""></div><p>' + esc(p.year) + " &middot; " + esc(p.kind) + "</p></a>";
      }).join("") || '<div class="empty">Nothing in the archive matches that yet.</div>';
    }
    if (rows) {
      rows.innerHTML = shown.map(function (p) {
        return '<tr><td class="num">' + esc(p.no) + '</td><td><a href="' + href(p) + '">' + esc(p.title) + "</a></td>" +
          "<td>" + esc(p.year) + "</td><td>" + esc(p.kind) + "</td></tr>";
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
      count.textContent = "Image " + String(cur).padStart(2, "0") + " of " + String(total).padStart(2, "0");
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
    var older = projects[(idx + 1) % projects.length];
    var newer = projects[(idx - 1 + projects.length) % projects.length];
    if (prev && newer) { prev.href = href(newer); prev.textContent = "\u2039 " + newer.title; }
    if (next && older) { next.href = href(older); next.textContent = older.title + " \u203A"; }
  }
})();
