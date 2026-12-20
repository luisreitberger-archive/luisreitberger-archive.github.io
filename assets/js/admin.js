/* Luis Reitberger Archive: admin mode.
   Sign in with a GitHub fine-grained token (this repository only, Contents: read and write).
   The token stays in this browser. Texts marked data-e (page text) or data-pk (project data)
   become editable; Save commits the changed files straight to the repository. */
(function () {
  "use strict";
  var REPO = "luisreitberger-archive/luisreitberger-archive.github.io";
  var BRANCH = "main";
  var API = "https://api.github.com/repos/" + REPO + "/contents/";
  var KEY = "lr-admin-token";
  var doc = document.documentElement;
  var root = doc.getAttribute("data-root") || "";

  function token() { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
  function setToken(t) { try { if (t) localStorage.setItem(KEY, t); else localStorage.removeItem(KEY); } catch (e) {} }

  function gh(path, opts) {
    opts = opts || {};
    opts.headers = Object.assign({
      "Accept": "application/vnd.github+json",
      "Authorization": "Bearer " + token(),
      "X-GitHub-Api-Version": "2022-11-28"
    }, opts.headers || {});
    return fetch(path, opts).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { var e = new Error(r.status + " " + t.slice(0, 200)); e.status = r.status; throw e; });
      return r.status === 204 ? null : r.json();
    });
  }
  function b64decode(s) {
    var bin = atob(s.replace(/\n/g, ""));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }
  function b64encode(str) {
    var bytes = new TextEncoder().encode(str), bin = "";
    for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function getFile(path) {
    return gh(API + path + "?ref=" + BRANCH + "&t=" + Date.now()).then(function (j) { return { sha: j.sha, text: b64decode(j.content) }; });
  }
  function putFile(path, text, sha, message) {
    return gh(API + path, { method: "PUT", body: JSON.stringify({ message: message, content: b64encode(text), sha: sha, branch: BRANCH }) });
  }
  function pagePath() {
    var p = location.pathname.replace(/^\/+/, "");
    if (!p || p.slice(-1) === "/") p += "index.html";
    return decodeURIComponent(p);
  }

  /* ---------- UI ---------- */
  var css = document.createElement("style");
  css.textContent =
    ".adm-modal{position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;font:12px/1.4 var(--body)}" +
    ".adm-card{background:#fff;border:1px solid #999;border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.35);width:min(420px,92vw);overflow:hidden}" +
    ".adm-card h2{margin:0;padding:8px 14px;font-size:12px;background:linear-gradient(180deg,#f4f4f4,#dcdcdc);border-bottom:1px solid #aaa}" +
    ".adm-card .in{padding:14px}.adm-card label{display:block;font-weight:bold;margin-bottom:4px}" +
    ".adm-card input{width:100%;padding:5px 6px;border:1px solid #888;font:12px var(--body)}" +
    ".adm-card .hint{color:#6e6e73;font-size:11px;margin:8px 0 0}.adm-card .err{color:#c43d00;margin:8px 0 0;min-height:1em}" +
    ".adm-card .row{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}" +
    ".adm-bar{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:150;display:flex;align-items:center;gap:8px;padding:6px 8px 6px 14px;border:1px solid #888;border-radius:999px;" +
    "background:linear-gradient(180deg,rgba(253,253,253,.96),rgba(225,225,225,.96));box-shadow:0 6px 24px rgba(0,0,0,.25);font:11px var(--body);white-space:nowrap}" +
    ".adm-bar b{color:#c43d00}.adm-bar .st{color:#555;min-width:110px}" +
    "html.adm-on [data-e],html.adm-on [data-pk]{outline:1px dashed rgba(255,79,0,.45);outline-offset:2px;border-radius:2px;cursor:text}" +
    "html.adm-on [data-e]:hover,html.adm-on [data-pk]:hover{outline-color:#ff4f00;background:rgba(255,79,0,.04)}" +
    "html.adm-on [data-e]:focus,html.adm-on [data-pk]:focus{outline:2px solid #ff4f00;background:#fffaf6}" +
    "html.adm-on .adm-dirty{outline:2px solid #ff7a33!important;background:#fff4ec}";
  document.head.appendChild(css);

  function modal(onDone) {
    var m = document.createElement("div");
    m.className = "adm-modal";
    m.innerHTML = '<form class="adm-card" role="dialog" aria-modal="true" aria-labelledby="adm-h"><h2 id="adm-h">Admin sign-in</h2><div class="in">' +
      '<label for="adm-t">GitHub access token</label><input id="adm-t" type="password" autocomplete="current-password" spellcheck="false">' +
      '<p class="hint">Fine-grained token for this repository with Contents: read and write. It is kept only in this browser.</p>' +
      '<p class="err" role="alert"></p><div class="row"><button class="btn" type="button" data-x>Cancel</button><button class="btn btn--gel" type="submit">Sign in</button></div></div></form>';
    document.body.appendChild(m);
    var input = m.querySelector("input"), err = m.querySelector(".err");
    input.focus();
    var close = function () { m.remove(); };
    m.querySelector("[data-x]").addEventListener("click", close);
    m.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    m.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var t = input.value.trim();
      if (!t) return;
      setToken(t);
      err.textContent = "Checking\u2026";
      gh("https://api.github.com/repos/" + REPO).then(function (r) {
        if (!r.permissions || !r.permissions.push) throw new Error("This token cannot write to the repository.");
        close(); onDone();
      }).catch(function (x) {
        setToken("");
        err.textContent = x.status === 401 ? "Token not accepted." : (x.message || "Sign-in failed.");
      });
    });
  }

  var bar, statusEl, saveBtn, editing = false, dirty = new Set();
  function paint(msg) {
    statusEl.textContent = msg || (dirty.size ? dirty.size + " unsaved change" + (dirty.size === 1 ? "" : "s") : "No changes");
    saveBtn.disabled = !dirty.size;
  }
  function editable() { return document.querySelectorAll("main [data-e], [data-pk]"); }
  function setEditing(on) {
    editing = on;
    doc.classList.toggle("adm-on", on);
    editable().forEach(function (el) {
      if (on) {
        if (!el.hasAttribute("data-orig")) el.setAttribute("data-orig", el.innerHTML);
        el.setAttribute("contenteditable", "true");
        el.spellcheck = true;
      } else el.removeAttribute("contenteditable");
    });
    bar.querySelector("[data-edit]").textContent = on ? "Stop editing" : "Edit texts";
  }
  function bindEditing() {
    document.addEventListener("input", function (e) {
      var el = e.target.closest && e.target.closest("[data-e],[data-pk]");
      if (!el || !editing) return;
      var changed = el.innerHTML !== el.getAttribute("data-orig");
      el.classList.toggle("adm-dirty", changed);
      if (changed) dirty.add(el); else dirty.delete(el);
      paint();
    });
    document.addEventListener("click", function (e) {
      if (!editing) return;
      var el = e.target.closest && e.target.closest("[data-e],[data-pk]");
      if (el && e.target.closest("a")) e.preventDefault();
      if (el && el.closest("a")) e.preventDefault();
    }, true);
    document.addEventListener("paste", function (e) {
      if (!editing || !(e.target.closest && e.target.closest("[data-e],[data-pk]"))) return;
      e.preventDefault();
      var text = (e.clipboardData || window.clipboardData).getData("text/plain");
      document.execCommand("insertText", false, text);
    });
    document.addEventListener("keydown", function (e) {
      if (!editing) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") { e.preventDefault(); save(); }
      var el = e.target.closest && e.target.closest("[data-e],[data-pk]");
      if (el && e.key === "Enter" && !e.shiftKey) { e.preventDefault(); el.blur(); }
    });
    window.addEventListener("beforeunload", function (e) { if (dirty.size) { e.preventDefault(); e.returnValue = ""; } });
  }
  function clean(html) { return html.replace(/\u00a0/g, " ").replace(/&nbsp;/g, " ").replace(/\s+contenteditable="true"/g, "").trim(); }

  function save() {
    if (!dirty.size) return;
    paint("Saving\u2026");
    saveBtn.disabled = true;
    var els = Array.from(dirty);
    var pageEdits = els.filter(function (el) { return el.hasAttribute("data-e") || (el.hasAttribute("data-pk") && !el.closest("[id=cards],[id=tiles],[id=project-list]")); });
    var pkEdits = els.filter(function (el) { return el.hasAttribute("data-pk"); });
    var path = pagePath();
    var jobs = [];
    if (pageEdits.length) {
      jobs.push(getFile(path).then(function (f) {
        var d = new DOMParser().parseFromString(f.text, "text/html");
        var missing = 0;
        pageEdits.forEach(function (el) {
          var sel = el.hasAttribute("data-e") ? '[data-e="' + el.getAttribute("data-e") + '"]' : '[data-pk="' + el.getAttribute("data-pk") + '"]';
          var t = d.querySelector("main " + sel);
          if (t) t.innerHTML = clean(el.innerHTML); else if (el.hasAttribute("data-e")) missing++;
        });
        if (missing) throw new Error("This page changed on GitHub. Reload and try again.");
        var out = "<!DOCTYPE html>\n" + d.documentElement.outerHTML + "\n";
        return putFile(path, out, f.sha, "Edit texts on " + path + " (admin)");
      }));
    }
    if (pkEdits.length) {
      jobs.push(getFile("assets/js/projects.js").then(function (f) {
        var m = f.text.match(/window\.LR_PROJECTS = (\[[\s\S]*?\]);\s*\nwindow\.LR_FEATURED/);
        if (!m) throw new Error("Could not read the project list.");
        var list = JSON.parse(m[1]);
        pkEdits.forEach(function (el) {
          var k = el.getAttribute("data-pk").split("."), p = list.filter(function (x) { return x.slug === k[0]; })[0];
          if (p) p[k[1]] = el.textContent.replace(/\s+/g, " ").trim();
        });
        var out = f.text.replace(m[1], JSON.stringify(list, null, 1));
        return putFile("assets/js/projects.js", out, f.sha, "Edit project texts (admin)");
      }));
    }
    // GitHub needs the two commits one after another
    jobs.reduce(function (p, j) { return p.then(function () { return j; }); }, Promise.resolve()).then(function () {
      els.forEach(function (el) { el.setAttribute("data-orig", el.innerHTML); el.classList.remove("adm-dirty"); });
      dirty.clear();
      paint("Saved. Live in about a minute.");
    }).catch(function (x) {
      paint(x.status === 409 ? "Conflict: reload and try again." : (x.status === 401 ? "Token expired: sign in again." : "Not saved: " + (x.message || "error")));
      saveBtn.disabled = false;
    });
  }

  function start() {
    bar = document.createElement("div");
    bar.className = "adm-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Admin");
    bar.innerHTML = "<b>Admin</b><span class=\"st\" aria-live=\"polite\"></span>" +
      '<button class="btn" type="button" data-edit>Edit texts</button>' +
      '<button class="btn btn--gel" type="button" data-save>Save</button>' +
      '<button class="btn" type="button" data-out>Sign out</button>';
    document.body.appendChild(bar);
    statusEl = bar.querySelector(".st");
    saveBtn = bar.querySelector("[data-save]");
    bar.querySelector("[data-edit]").addEventListener("click", function () { setEditing(!editing); });
    saveBtn.addEventListener("click", save);
    bar.querySelector("[data-out]").addEventListener("click", function () {
      if (dirty.size && !window.confirm("Discard unsaved changes?")) return;
      dirty.clear(); setEditing(false); setToken(""); bar.remove(); location.reload();
    });
    bindEditing();
    paint();
    var link = document.querySelector("[data-admin]");
    if (link) link.textContent = "Admin (signed in)";
  }

  window.LR_ADMIN = {
    open: function () { if (token()) { if (!bar) start(); } else modal(start); }
  };
  if (token()) start();
})();
