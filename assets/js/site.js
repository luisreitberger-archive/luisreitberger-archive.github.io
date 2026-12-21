/* Luis Reitberger Archive: shared header, footer, loader, sound, and page builders. */
(function () {
  "use strict";
  var doc = document.documentElement;
  var root = doc.getAttribute("data-root") || "";
  var page = doc.getAttribute("data-page") || "";
  var sub = doc.getAttribute("data-sub") || "";
  var projects = window.LR_PROJECTS || [];
  var groups = window.LR_GROUPS || [];
  var pinnedFirst = function (list) { return list.filter(function (p) { return p.pinned; }).concat(list.filter(function (p) { return !p.pinned; })); };
  projects = pinnedFirst(projects);
  var pinMark = function (p) { return p.pinned ? '<span class="pin" title="Pinned">Pinned</span>' : ""; };
  var finished = projects.filter(function (p) { return p.status !== "ongoing"; });
  var featured = (window.LR_FEATURED || []).map(function (s) { return projects.filter(function (p) { return p.slug === s; })[0]; }).filter(Boolean);
  function groupName(id) { var g = groups.filter(function (x) { return x.id === id; })[0]; return g ? g.name : ""; }
  var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  window.LR_ADMIN_V = "1";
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
  function cover(p) { return p.covers ? root + "assets/projects/" + p.slug + "/cover-01-s.webp?v=3" : ""; }
  function thumb(p, n) {
    return p.covers ? '<div class="ph real"><img src="' + cover(p) + '" alt=""></div>' : '<div class="ph"><img src="' + img(p, n) + '" alt=""></div>';
  }
  function img(p, n) {
    return root + "assets/img/project-0" + (p.ph || 1) + "-" + String(n).padStart(2, "0") + ".svg";
  }
  function href(p) { return root + "projects/" + p.slug + ".html"; }

  /* ---------- header: tabs + sub-navigation ---------- */
  var tabs = [
    ["index", "Home", "index.html"],
    ["archive", "Archive", "archive.html"],
    ["projects", "Projects", featured[0] ? "projects/" + featured[0].slug + ".html" : "archive.html"],
    ["about", "About", "about.html"],
    ["contact", "Contact", "contact.html"]
  ];
  var subs = [["latest", "Latest", "index.html#latest"]];
  groups.forEach(function (g) { subs.push([g.id, g.name, "archive.html#" + g.id]); });
  subs.push(["all", "All Projects", "archive.html"], ["cv", "CV", "about.html"], ["imprint", "Imprint", "imprint.html"]);

  var header = document.getElementById("site-header");
  if (header) {
    var t = '<a class="skip" href="#main">Skip to content</a><nav class="tabbar" aria-label="Main">';
    tabs.forEach(function (tab, i) {
      t += '<a class="tab" href="' + root + tab[2] + '"' +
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
      '<a class="badge" href="' + root + 'index.html"><b>&gt;&lt;</b><span>LUIS<br>REITBERGER<br>ARCHIVE</span></a>' +
      '<span class="badge badge--blue"><b>&#9679;</b><span>BEST VIEWED<br>ANYWHERE</span></span>' +
      '<a class="badge" href="https://pages.github.com/" rel="noopener"><b>GH</b><span>HOSTED ON<br>GITHUB</span></a>' +
      "</div>" +
      '<button class="sound" type="button" aria-pressed="false">Sound: Off</button>' +
      '<p class="admin-link"><a href="#admin" data-admin>Admin</a></p>';
  }

  /* ---------- admin mode (loaded only when used) ---------- */
  var loadAdmin = function (open) {
    if (window.LR_ADMIN) { if (open) window.LR_ADMIN.open(); return; }
    var sc = document.createElement("script");
    sc.src = root + "assets/js/admin.js?v=" + (window.LR_ADMIN_V || "1");
    sc.onload = function () { if (open) window.LR_ADMIN.open(); };
    document.body.appendChild(sc);
  };
  var hasToken = false;
  try { hasToken = !!localStorage.getItem("lr-admin-token"); } catch (e) {}
  if (hasToken) loadAdmin(false);
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-admin]");
    if (a) { e.preventDefault(); loadAdmin(true); }
  });

  /* ---------- sound: small synthesized UI sounds (on by default, remembered) ---------- */
  var soundBtn = document.querySelector(".sound");
  var audio = null, noiseBuf = null;
  var soundOn = true;
  try { soundOn = localStorage.getItem("lr-sound") !== "off"; } catch (e) {}
  function paintSound() {
    if (!soundBtn) return;
    soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
    soundBtn.textContent = "Sound: " + (soundOn ? "On" : "Off");
  }
  function ctx() {
    if (!audio) {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      var len = Math.floor(audio.sampleRate * 0.4);
      noiseBuf = audio.createBuffer(1, len, audio.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (audio.state === "suspended") audio.resume();
    return audio;
  }
  function out(ac, vol) { var g = ac.createGain(); g.gain.value = vol; g.connect(ac.destination); return g; }
  function tone(ac, dest, type, f0, f1, t, dur, peak) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(ac, dest, t, dur, ftype, f0, f1, q, peak) {
    var n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    n.buffer = noiseBuf; f.type = ftype; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.02, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f); f.connect(g); g.connect(dest); n.start(t); n.stop(t + dur + 0.02);
  }
  var SOUNDS = {
    /* plastic tab "tock": a filtered click with a short wooden body */
    tab: function (ac, o, t) { noise(ac, o, t, 0.025, "bandpass", 3200, 3200, 1.2, 0.5); tone(ac, o, "triangle", 420, 260, t, 0.06, 0.35); },
    /* light tick for links and the sub-navigation */
    link: function (ac, o, t) { noise(ac, o, t, 0.018, "highpass", 4500, 4500, 0.7, 0.35); tone(ac, o, "sine", 1900, 1500, t, 0.03, 0.12); },
    /* gel button: a soft, round bubble pop */
    gel: function (ac, o, t) { tone(ac, o, "sine", 980, 420, t, 0.09, 0.42); noise(ac, o, t, 0.02, "bandpass", 2400, 2400, 2, 0.2); },
    /* slide change: a short paper swish */
    swish: function (ac, o, t) { noise(ac, o, t, 0.16, "bandpass", 900, 4200, 0.9, 0.35); },
    /* fold open / close: two rising or falling notes */
    open: function (ac, o, t) { tone(ac, o, "sine", 660, 660, t, 0.07, 0.22); tone(ac, o, "sine", 990, 990, t + 0.055, 0.09, 0.2); },
    close: function (ac, o, t) { tone(ac, o, "sine", 990, 990, t, 0.07, 0.2); tone(ac, o, "sine", 660, 660, t + 0.055, 0.09, 0.2); },
    /* sound switched on: a small chime */
    chime: function (ac, o, t) { tone(ac, o, "sine", 1046, 1046, t, 0.35, 0.22); tone(ac, o, "sine", 1568, 1568, t + 0.07, 0.4, 0.16); tone(ac, o, "sine", 2093, 2093, t + 0.07, 0.25, 0.05); }
  };
  function play(name) {
    if (!soundOn || !SOUNDS[name]) return;
    try { var ac = ctx(); SOUNDS[name](ac, out(ac, 0.5), ac.currentTime + 0.005); } catch (e) {}
  }
  window.LR_SOUND = play;
  if (soundBtn) {
    paintSound();
    soundBtn.addEventListener("click", function () {
      soundOn = !soundOn;
      try { localStorage.setItem("lr-sound", soundOn ? "on" : "off"); } catch (e) {}
      paintSound();
      play("chime");
    });
  }
  function soundFor(el) {
    if (!el || el.classList.contains("sound")) return null;
    if (el.matches(".tab")) return "tab";
    if (el.matches(".cv-arrow, .cv-dots button, [data-cv]")) return "swish";
    if (el.matches(".btn--gel")) return "gel";
    if (el.matches("summary")) return el.parentNode && el.parentNode.open ? "close" : "open";
    if (el.matches(".btn, button")) return "gel";
    return "link";
  }
  var SEL = ".tab, a[href], button, summary, [role=button]";
  /* pointerdown, so the sound starts before a link opens the next page */
  document.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    play(soundFor(e.target.closest && e.target.closest(SEL)));
  });
  /* keyboard activation (Enter / Space) arrives as a click with no pointer */
  document.addEventListener("click", function (e) {
    if (e.detail !== 0) return;
    play(soundFor(e.target.closest && e.target.closest(SEL)));
  });

  /* ---------- loader: first visit only, under 1 s ---------- */
  if (doc.classList.contains("lr-intro")) {
    var loader = document.createElement("div");
    loader.className = "loader";
    loader.setAttribute("role", "status");
    loader.innerHTML = '<div class="loader-card"><div class="loader-mark" aria-hidden="true">&gt;archive&lt;</div>' +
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
        '<div class="ph"><img src="' + img(p, 1) + '" alt=""></div>' +
        '<span class="cap">' + esc(p.year) + " &middot; " + esc(p.kind) + "</span></a>";
    });
    hero.outerHTML = cells;
  }
  var news = document.getElementById("news-item");
  if (news) {
    news.innerHTML = '<a href="' + root + 'archive.html#year-2">Year 2, Semester 1 Projects are coming to an end.</a>';
    var when = document.getElementById("news-when");
    if (when) when.textContent = fmtDate(window.LR_UPDATED || "2026-12-20");
  }
  /* Home order: pinned first, then by upload date, newest first */
  var homeOrder = finished.filter(function (p) { return p.pinned; }).concat(
    finished.filter(function (p) { return !p.pinned; }).map(function (p, i) { return [p, i]; })
      .sort(function (a, b) { return a[0].added < b[0].added ? 1 : a[0].added > b[0].added ? -1 : a[1] - b[1]; })
      .map(function (x) { return x[0]; }));
  var cards = document.getElementById("cards");
  if (cards) {
    cards.innerHTML = homeOrder.slice(0, 4).map(function (p) {
      return '<a class="box card" href="' + href(p) + '"><span class="title" data-pk="' + p.slug + '.title">' + esc(p.title) + "</span>" +
        '<div class="body">' + thumb(p, 2) + '<div class="card-text"><p class="oneline" data-pk="' + p.slug + '.sub">' + esc(p.sub) + '</p><p class="home-meta">' + esc(p.year) + " &middot; " + esc(p.kind) + '</p></div></div></a>';
    }).join("");
  }
  var list = document.getElementById("project-list");
  if (list) {
    list.innerHTML = homeOrder.slice(4, 9).map(function (p) {
      return '<p class="entry oneline"><a href="' + href(p) + '">' + esc(p.title) + "</a>" + pinMark(p) + '. <span data-pk="' + p.slug + '.sub">' + esc(p.sub) + '</span><span class="home-meta">' + esc(p.year) + " &middot; " + esc(p.kind) + "</span></p>";
    }).join("");
  }
  var dl = document.getElementById("latest-rows");
  if (dl) {
    dl.innerHTML = groups.map(function (g) {
      var n = projects.filter(function (p) { return p.group === g.id; }).length;
      return '<div class="dl-row"><a href="' + root + 'archive.html#' + g.id + '">' + esc(g.name) + '</a><span class="meta">&mdash; ' + n + " projects</span></div>";
    }).join("") + '<div class="dl-row"><a href="' + root + 'archive.html">All projects</a></div>';
  }

  /* ---------- archive ---------- */
  var tiles = document.getElementById("tiles");
  var rows = document.getElementById("rows");
  if (tiles || rows) {
    var q = (new URLSearchParams(location.search).get("q") || "").trim();
    var ql = q.toLowerCase();
    var shown = projects.filter(function (p) {
      return !ql || (p.title + " " + p.sub + " " + p.summary + " " + p.kind + " " + p.year).toLowerCase().indexOf(ql) > -1;
    });
    var status = document.getElementById("archive-status");
    if (status) {
      status.textContent = q ? shown.length + " result" + (shown.length === 1 ? "" : "s") + " for \u201C" + q + "\u201D" : projects.length + " projects";
    }
    var input = document.getElementById("q");
    if (input && q) input.value = q;
    var tile = function (p) {
      var on = p.status === "ongoing";
      var inner = '<span class="title"><span data-pk="' + p.slug + '.title">' + esc(p.title) + "</span>" + pinMark(p) + "</span>" + '<span class="tile-sub" data-pk="' + p.slug + '.sub">' + esc(p.sub) + "</span>" +
        '' + thumb(p, 1) + '<p>' + (on ? "In progress" : esc(p.year) + " &middot; " + esc(p.kind)) + "</p>";
      return on ? '<div class="tile is-ongoing" aria-label="' + esc(p.title) + ', in progress">' + inner + "</div>"
                : '<a class="tile" href="' + href(p) + '">' + inner + "</a>";
    };
    if (tiles) {
      var html = "";
      var pins = shown.filter(function (p) { return p.pinned; });
      if (pins.length) {
        html += '<section class="tile-group tile-group--pinned" id="pinned"><div class="tile-group-head"><h2 class="display display-s">Pinned</h2><span class="meta">Personal work I am proudest of.</span></div>' +
          '<div class="tiles">' + pins.map(tile).join("") + "</div></section>";
      }
      groups.forEach(function (g) {
        var inG = shown.filter(function (p) { return p.group === g.id && !p.pinned; });
        if (!inG.length) return;
        html += '<section class="tile-group" id="' + g.id + '"><div class="tile-group-head"><h2 class="display display-s">' + esc(g.name) + '</h2><span class="meta">' + esc(g.note) + "</span></div>" +
          '<div class="tiles">' + inG.map(tile).join("") + "</div></section>";
      });
      tiles.innerHTML = html || '<div class="empty">Nothing in the archive matches that yet.</div>';
    }
    if (rows) {
      rows.innerHTML = shown.map(function (p) {
        var on = p.status === "ongoing";
        return '<tr' + (on ? ' class="is-ongoing"' : "") + "><td>" + esc(groupName(p.group)) + "</td><td>" +
          (on ? esc(p.title) + " (in progress)" : '<a href="' + href(p) + '">' + esc(p.title) + "</a>" + pinMark(p)) + "</td>" +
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
      th += '<button type="button" data-n="' + i + '" aria-label="Image ' + i + " of " + total + '"><img src="' + img(proj || {}, i) + '" alt=""></button>';
    }
    thumbs.innerHTML = th;
    var show = function (n) {
      cur = (n - 1 + total) % total + 1;
      stage.src = img(proj || {}, cur);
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


  }

  /* ---------- about: expand / collapse the timeline ---------- */
  var tlBtn = document.querySelector("[data-tl-toggle]");
  if (tlBtn) {
    var tlItems = document.querySelectorAll(".tl details");
    var paintTl = function () {
      var allOpen = Array.prototype.every.call(tlItems, function (d) { return d.open; });
      tlBtn.textContent = allOpen ? "Collapse all" : "Expand all";
    };
    tlBtn.addEventListener("click", function () {
      var allOpen = Array.prototype.every.call(tlItems, function (d) { return d.open; });
      tlItems.forEach(function (d) { d.open = !allOpen; });
      paintTl();
    });
    tlItems.forEach(function (d) { d.addEventListener("toggle", paintTl); });
    paintTl();
  }

  /* ---------- project pager (top of project pages) ---------- */
  var pgPrev = document.getElementById("pager-prev");
  if (pgPrev) {
    var here = location.pathname.split("/").pop().replace(".html", "");
    var proj = finished.filter(function (p) { return p.slug === here; })[0];
    var idx = finished.indexOf(proj);
    var prev = document.getElementById("pager-prev");
    var next = document.getElementById("pager-next");
    var older = finished[(idx + 1) % finished.length];
    var newer = finished[(idx - 1 + finished.length) % finished.length];
    if (prev && newer) { prev.href = href(newer); prev.textContent = "\u2039 " + newer.title; }
    if (next && older) { next.href = href(older); next.textContent = older.title + " \u203A"; }
  }

  /* ---------- project covers ---------- */
  var cv = document.querySelector(".cv");
  if (cv) {
    var slidesEl = cv.querySelectorAll(".cv-slide"), dotsEl = cv.querySelectorAll(".cv-dots button"), cvN = slidesEl.length, cvI = 1;
    var cvCount = cv.querySelector(".cv-count");
    var cvShow = function (i) {
      cvI = (i - 1 + cvN) % cvN + 1;
      slidesEl.forEach(function (s, k) { s.hidden = k + 1 !== cvI; });
      dotsEl.forEach(function (d, k) { d.setAttribute("aria-current", k + 1 === cvI ? "true" : "false"); });
      cvCount.textContent = String(cvI).padStart(2, "0") + " / " + String(cvN).padStart(2, "0");
    };
    cv.querySelector(".cv-prev").addEventListener("click", function () { cvShow(cvI - 1); });
    cv.querySelector(".cv-next").addEventListener("click", function () { cvShow(cvI + 1); });
    dotsEl.forEach(function (d) { d.addEventListener("click", function () { cvShow(parseInt(d.getAttribute("data-go"), 10)); }); });
    cv.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { cvShow(cvI - 1); play("swish"); e.preventDefault(); }
      if (e.key === "ArrowRight") { cvShow(cvI + 1); play("swish"); e.preventDefault(); }
    });
    var tx = null;
    cv.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
    cv.addEventListener("touchend", function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 40) { cvShow(cvI + (dx < 0 ? 1 : -1)); play("swish"); }
    });
    cvShow(1);
  }

  /* ---------- video viewer: one video at a time, plays only on Play ---------- */
  var vd = document.querySelector(".vdoc");
  if (vd) {
    var clips = vd.querySelectorAll(".vdoc-clip"), vThumbs = vd.querySelectorAll(".doc-thumbs button");
    var vCount = vd.querySelector(".doc-count"), vLink = vd.querySelector(".vdoc-link"), vI = 1, vN = clips.length;
    var vShow = function (i) {
      vI = (i - 1 + vN) % vN + 1;
      clips.forEach(function (c, k) {
        var on = k + 1 === vI;
        var cv = c.querySelector("video");
        if (!on && cv) cv.pause();
        c.hidden = !on;
      });
      vThumbs.forEach(function (t, k) { t.setAttribute("aria-current", k + 1 === vI ? "true" : "false"); });
      vCount.textContent = vd.classList.contains("gdoc") ? (clips[vI - 1].getAttribute("data-kind") + " " + vI + " of " + vN) : ("Video " + vI + " of " + vN);
      var th = vThumbs[vI - 1]; if (th && vd.classList.contains("gdoc")) { var nav = th.parentNode, nr = nav.getBoundingClientRect(), tr = th.getBoundingClientRect(); nav.scrollTop += (tr.top - nr.top) - (nav.clientHeight - tr.height) / 2; }
      var href = clips[vI - 1].getAttribute("data-link");
      if (vLink) { vLink.hidden = !href; if (href) vLink.href = href; }
    };
    vd.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("[data-vid], [data-vdoc]");
      if (!t) return;
      var act = t.getAttribute("data-vdoc");
      if (t.hasAttribute("data-vid")) vShow(parseInt(t.getAttribute("data-vid"), 10));
      else if (act === "prev") vShow(vI - 1);
      else if (act === "next") vShow(vI + 1);
      else if (act === "full") {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (vd.requestFullscreen) vd.requestFullscreen();
      }
    });
    /* site-styled controls instead of the browser's */
    var IC = {
      play: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M4.5 2.5v11l9-5.5z" fill="currentColor"/></svg>',
      pause: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor"/></svg>',
      sound: '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5M12.5 3.5a6 6 0 0 1 0 9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
      mute: '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 6l4 4M15 6l-4 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
      full: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
      big: '<svg viewBox="0 0 16 16" width="24" height="24" aria-hidden="true"><path d="M4.5 2.5v11l9-5.5z" fill="currentColor"/></svg>'
    };
    var mmss = function (t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
    var stageEl = vd.querySelector(".vdoc-stage");
    if (stageEl) stageEl.addEventListener("keydown", function (e) {
      if (e.target.closest && e.target.closest(".vp-track")) return;
      if (e.key === "ArrowLeft") { vShow(vI - 1); e.preventDefault(); }
      if (e.key === "ArrowRight") { vShow(vI + 1); e.preventDefault(); }
    });
    clips.forEach(function (c) {
      var v = c.querySelector("video");
      if (!v) return;
      v.removeAttribute("controls");
      var wrap = document.createElement("div");
      wrap.className = "vp";
      v.parentNode.insertBefore(wrap, v);
      wrap.appendChild(v);
      wrap.insertAdjacentHTML("beforeend",
        '<button class="vp-big" type="button" aria-label="Play">' + IC.big + '</button>' +
        '<div class="vp-bar"><button class="btn vp-pp" type="button" aria-label="Play">' + IC.play + '</button>' +
        '<span class="vp-time">0:00 / ' + (c.querySelector("figcaption span").textContent.split("\u00b7").pop().trim()) + '</span>' +
        '<span class="vp-track" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><span class="vp-fill"></span></span>' +
        '<button class="btn vp-mute" type="button" aria-label="Mute">' + IC.sound + '</button>' +
        '<button class="btn vp-full" type="button" aria-label="Full screen">' + IC.full + '</button></div>');
      var pp = wrap.querySelector(".vp-pp"), big = wrap.querySelector(".vp-big"), fill = wrap.querySelector(".vp-fill"),
          track = wrap.querySelector(".vp-track"), time = wrap.querySelector(".vp-time"), mute = wrap.querySelector(".vp-mute");
      var toggle = function () { if (v.paused) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause(); };
      var paint = function () {
        var on = !v.paused;
        wrap.classList.toggle("is-playing", on);
        pp.innerHTML = on ? IC.pause : IC.play;
        pp.setAttribute("aria-label", on ? "Pause" : "Play");
      };
      var tick = function () {
        var d = v.duration || 0, p = d ? v.currentTime / d * 100 : 0;
        fill.style.width = p + "%";
        track.setAttribute("aria-valuenow", Math.round(p));
        if (d) time.textContent = mmss(v.currentTime) + " / " + mmss(d);
      };
      big.addEventListener("click", toggle);
      pp.addEventListener("click", toggle);
      v.addEventListener("click", toggle);
      v.addEventListener("play", paint); v.addEventListener("pause", paint); v.addEventListener("ended", paint);
      v.addEventListener("timeupdate", tick); v.addEventListener("loadedmetadata", tick);
      var seek = function (e) {
        var r = track.getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        if (v.duration) { v.currentTime = x * v.duration; tick(); }
        else { v.preload = "metadata"; v.addEventListener("loadedmetadata", function once() { v.removeEventListener("loadedmetadata", once); v.currentTime = x * v.duration; tick(); }); v.load(); }
      };
      track.addEventListener("click", seek);
      track.addEventListener("keydown", function (e) {
        if (!v.duration) return;
        if (e.key === "ArrowRight") { v.currentTime = Math.min(v.duration, v.currentTime + 5); e.preventDefault(); }
        if (e.key === "ArrowLeft") { v.currentTime = Math.max(0, v.currentTime - 5); e.preventDefault(); }
      });
      mute.addEventListener("click", function () {
        v.muted = !v.muted;
        mute.innerHTML = v.muted ? IC.mute : IC.sound;
        mute.setAttribute("aria-label", v.muted ? "Unmute" : "Mute");
      });
      wrap.querySelector(".vp-full").addEventListener("click", function () {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (wrap.requestFullscreen) wrap.requestFullscreen();
        else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
      });
    });
    vShow(1);
  }

  /* ---------- document viewer: pages, zoom, thumbnails, full screen ---------- */
  var docEl = document.querySelector(".doc:not(.vdoc)");
  if (docEl) {
    var scroller = docEl.querySelector(".doc-scroll"), pagesEl = docEl.querySelectorAll(".doc-page");
    var thumbsEl = docEl.querySelectorAll(".doc-thumbs button"), countEl = docEl.querySelector(".doc-count"), zoomEl = docEl.querySelector(".doc-zoom");
    var total = pagesEl.length, zoom = 1, curPage = 1;
    var fitWidth = function () { return Math.min(scroller.clientWidth - 36, 760); };
    var applyZoom = function () {
      var w = Math.round(fitWidth() * zoom);
      docEl.style.setProperty("--doc-w", w + "px");
      docEl.querySelector(".doc-pages").style.width = Math.max(w + 36, scroller.clientWidth) + "px";
      zoomEl.textContent = Math.round(zoom * 100) + "%";
    };
    var setZoom = function (z) {
      var ratio = scroller.scrollTop / Math.max(1, scroller.scrollHeight);
      zoom = Math.max(0.5, Math.min(3, z));
      applyZoom();
      scroller.scrollTop = ratio * scroller.scrollHeight;
    };
    var paintPage = function (n) {
      curPage = n;
      countEl.textContent = "Page " + n + " of " + total;
      thumbsEl.forEach(function (b) { b.setAttribute("aria-current", b.getAttribute("data-pg") === String(n) ? "true" : "false"); });
    };
    var pageTop = function (k) { return pagesEl[k].getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop; };
    var goPage = function (n) {
      n = Math.max(1, Math.min(total, n));
      scroller.scrollTo({ top: pageTop(n - 1) - 18, behavior: reduceMotion ? "auto" : "smooth" });
      paintPage(n);
    };
    scroller.addEventListener("scroll", function () {
      var mid = scroller.scrollTop + scroller.clientHeight / 3, n = 1;
      pagesEl.forEach(function (p, k) { if (pageTop(k) <= mid) n = k + 1; });
      if (n !== curPage) paintPage(n);
    });
    docEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-doc]");
      var t = e.target.closest("[data-pg]");
      if (t) { goPage(parseInt(t.getAttribute("data-pg"), 10)); return; }
      if (!b) return;
      var a = b.getAttribute("data-doc");
      if (a === "prev") goPage(curPage - 1);
      if (a === "next") goPage(curPage + 1);
      if (a === "in") setZoom(zoom + 0.25);
      if (a === "out") setZoom(zoom - 0.25);
      if (a === "fit") setZoom(1);
      if (a === "full") {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (docEl.requestFullscreen) docEl.requestFullscreen();
      }
    });
    scroller.addEventListener("keydown", function (e) {
      if (e.key === "+" || e.key === "=") { setZoom(zoom + 0.25); e.preventDefault(); }
      if (e.key === "-") { setZoom(zoom - 0.25); e.preventDefault(); }
      if (e.key === "PageDown" || e.key === "ArrowRight") { goPage(curPage + 1); e.preventDefault(); }
      if (e.key === "PageUp" || e.key === "ArrowLeft") { goPage(curPage - 1); e.preventDefault(); }
    });
    scroller.addEventListener("wheel", function (e) {
      if (e.ctrlKey) { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.08 : 0.92)); }
    }, { passive: false });
    document.addEventListener("fullscreenchange", function () {
      var f = docEl.querySelector('[data-doc="full"]');
      f.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen";
      setTimeout(applyZoom, 50);
    });
    window.addEventListener("resize", applyZoom);
    applyZoom();
    paintPage(1);
  }
})();
