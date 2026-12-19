/*! edonating for WordPress 1.2.0 | GPL-2.0-or-later | https://edonating.com
 * Shows edonating donation forms in a frame, sizes the frame to fit, and opens the popup for button mode.
 * The same as edonating.com/embed.js, except that the address comes from the plugin. */
(function () {
  "use strict";
  if (window.__edonatingLoaded) return;
  window.__edonatingLoaded = true;

  // Set by the plugin (EDONATING_ORIGIN); only an https address, or localhost for testing, is accepted.
  var given = typeof window.edonatingOrigin === "string" ? window.edonatingOrigin : "";
  var ORIGIN = /^(https:\/\/[a-z0-9.-]+|http:\/\/(localhost|127\.0\.0\.1))(:\d+)?$/i.test(given) ? given : "https://edonating.com";
  var frames = [];

  // How the page wants the form to look, from data attributes: design, font, layout, steps, accent, hide (passed to the form,
  // which ignores anything it doesn't know), and width and align (used here). Only known words and colours get through.
  var WORDS = { design: /^(soft|outline|bold)$/, font: /^(modern|classic|plain)$/, layout: /^(narrow|wide)$/, steps: /^(auto|one|two)$/ };
  var PARTS = /^(title|name|heading|description|impact|giftaid|fees|updates)$/;
  function options(el) {
    var q = "";
    for (var k in WORDS) {
      var v = el.getAttribute("data-" + k);
      if (v && WORDS[k].test(v)) q += "&" + k + "=" + v;
    }
    var accent = (el.getAttribute("data-accent") || "").replace(/^#/, "");
    if (/^[0-9a-f]{6}$/i.test(accent)) q += "&accent=" + accent;
    var hide = (el.getAttribute("data-hide") || "").split(",").filter(function (p) { return PARTS.test(p.trim()); });
    if (hide.length) q += "&hide=" + hide.join(",").replace(/\s/g, "");
    var width = el.getAttribute("data-width");
    var max = width === "full" ? "none" : width === "wide" || (!width && el.getAttribute("data-layout") === "wide") ? "860px" : "480px";
    var align = el.getAttribute("data-align");
    var margin = align === "left" ? "0 auto 0 0" : align === "right" ? "0 0 0 auto" : "0 auto";
    return { query: q, max: max, margin: margin, align: align === "left" || align === "right" ? align : "center" };
  }

  function makeFrame(formId, opt) {
    var f = document.createElement("iframe");
    f.__edonatingId = formId;
    // The page the form is on (no query or fragment), so edonating can help if the embed misbehaves there.
    f.src = ORIGIN + "/f/" + encodeURIComponent(formId) + "?embed=1&sized=1" + opt.query + "&page=" + encodeURIComponent(location.origin + location.pathname);
    f.title = "Donation form";
    f.setAttribute("allow", "payment *");
    f.setAttribute("loading", "lazy");
    f.style.cssText = "width:100%;max-width:" + opt.max + ";border:0;display:block;margin:" + opt.margin + ";height:1300px;background:transparent;color-scheme:normal;";
    frames.push(f);
    return f;
  }

  // A line above the form while it loads. If the form hasn't said hello a few seconds after its frame loads (our
  // server unreachable, or a blocker or firewall stopping the frame), the empty frame is hidden and a link is shown.
  function makeStatus(f, formId, opt) {
    var s = document.createElement("p");
    s.setAttribute("role", "status");
    s.style.cssText = "margin:12px auto;padding:0 36px;max-width:" + opt.max + ";box-sizing:border-box;text-align:center;font:15px/1.5 system-ui,sans-serif;";
    s.textContent = "Loading the donation form\u2026";
    f.__edonatingStatus = s;
    f.addEventListener("load", function () {
      setTimeout(function () {
        if (f.__edonatingOk) return;
        // Tell edonating the form didn't load here (the page and the problem only), so it can help the charity.
        try {
          var report = JSON.stringify({ form: formId, page: location.origin + location.pathname, event: "not_loaded" });
          if (navigator.sendBeacon) navigator.sendBeacon(ORIGIN + "/api/embed-log", new Blob([report], { type: "text/plain" }));
        } catch (e) {}
        f.style.display = "none";
        if (f.__edonatingSkeleton) f.__edonatingSkeleton.remove();
        s.style.display = "";
        s.textContent = "The donation form didn\u2019t load. ";
        var a = document.createElement("a");
        a.href = ORIGIN + "/f/" + encodeURIComponent(formId);
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = "Open it on its own page";
        s.appendChild(a);
      }, 6000);
    });
    return s;
  }

  // Start connecting to edonating straight away, so the form arrives sooner.
  try {
    var pre = document.createElement("link");
    pre.rel = "preconnect";
    pre.href = ORIGIN;
    document.head.appendChild(pre);
  } catch (e) {}

  // The form's height last time this browser showed it, so the space is right from the start and nothing jumps.
  function remembered(formId) {
    try {
      var v = Number(localStorage.getItem("edonating:h:" + formId));
      if (v > 200 && v < 2000) return v;
    } catch (e) {}
    return 1250;
  }

  // Grey shapes laid out like the form, shown until the form is ready, with a soft shimmer (none if the visitor
  // prefers less motion). Screen readers hear "Loading the donation form".
  function makeSkeleton(opt, height) {
    if (!document.getElementById("edonating-skeleton-style")) {
      var st = document.createElement("style");
      st.id = "edonating-skeleton-style";
      st.textContent = ".edn-sk{background:linear-gradient(90deg,#eef0f3 25%,#f7f8fa 37%,#eef0f3 63%);background-size:400% 100%;animation:edn-sh 1.4s ease infinite}" +
        "@keyframes edn-sh{0%{background-position:100% 50%}100%{background-position:0 50%}}@media (prefers-reduced-motion:reduce){.edn-sk{animation:none}}";
      document.head.appendChild(st);
    }
    var d = document.createElement("div");
    d.setAttribute("role", "status");
    d.style.cssText = "box-sizing:border-box;width:100%;max-width:" + opt.max + ";margin:" + opt.margin + ";height:" + height + "px;padding:20px 16px;overflow:hidden;";
    var sr = document.createElement("span");
    sr.textContent = "Loading the donation form\u2026";
    sr.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;";
    d.appendChild(sr);
    // [width %, height px, gap below px, columns]
    var rows = [[35, 10, 10, 1], [70, 22, 12, 1], [95, 10, 6, 1], [80, 10, 20, 1], [100, 38, 12, 1], [100, 40, 12, 4], [100, 40, 20, 1],
      [100, 40, 12, 2], [100, 40, 20, 1], [100, 120, 20, 1], [100, 30, 20, 1], [100, 46, 0, 1]];
    // Add field rows until the placeholder fills the space the form will take, so no empty gap shows under it.
    var used = 40;
    for (var u = 0; u < rows.length; u++) used += rows[u][1] + rows[u][2];
    while (used + 52 <= height) { rows.splice(9, 0, [100, 40, 12, 1]); used += 52; }
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var row = document.createElement("div");
      row.style.cssText = "display:flex;gap:8px;width:" + r[0] + "%;margin-bottom:" + r[2] + "px;";
      for (var c = 0; c < r[3]; c++) {
        var b = document.createElement("div");
        b.className = "edn-sk";
        b.style.cssText = "flex:1;height:" + r[1] + "px;border-radius:" + (r[1] > 30 ? 10 : 6) + "px;";
        row.appendChild(b);
      }
      d.appendChild(row);
    }
    return d;
  }

  function mountInline(el, formId) {
    var opt = options(el);
    el.textContent = "";
    var f = makeFrame(formId, opt);
    f.__edonatingStart = Date.now();
    var height = remembered(formId);
    var wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;";
    var sk = makeSkeleton(opt, height);
    f.__edonatingSkeleton = sk;
    // Load straight away: an inline form is usually what the page is for, so the browser shouldn't wait to fetch it.
    f.removeAttribute("loading");
    // The frame loads underneath the skeleton and takes its place once the form says it's ready.
    f.style.position = "absolute";
    f.style.top = "0";
    f.style.left = "0";
    f.style.right = "0";
    f.style.visibility = "hidden";
    f.style.height = height + "px";
    var status = makeStatus(f, formId, opt);
    status.style.display = "none";
    el.appendChild(status);
    wrap.appendChild(sk);
    wrap.appendChild(f);
    el.appendChild(wrap);
    // Space the page held for the form before this script ran (from the copied code) is no longer needed.
    el.style.minHeight = "";
  }

  function mountButton(el, formId) {
    var opt = options(el);
    var label = el.getAttribute("data-label") || "Donate";
    var given = el.getAttribute("data-color") || el.getAttribute("data-accent") || "";
    if (given && given.charAt(0) !== "#") given = "#" + given;
    var color = /^#[0-9a-f]{6}$/i.test(given) ? given : "#1d1707";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    btn.style.cssText =
      "background:" + color + ";color:#fff;border:0;border-radius:999px;padding:12px 28px;font:600 15px/1 system-ui,sans-serif;cursor:pointer;";
    btn.addEventListener("click", function () { openModal(formId, opt); });
    el.textContent = "";
    el.style.textAlign = opt.align;
    el.appendChild(btn);
  }

  // Lucide's "x" icon (ISC licence), drawn as SVG so it looks the same in every browser and font.
  function closeIcon() {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    var attrs = { width: "22", height: "22", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2.25", "stroke-linecap": "round", "aria-hidden": "true", focusable: "false" };
    for (var k in attrs) svg.setAttribute(k, attrs[k]);
    ["M18 6 6 18", "m6 6 12 12"].forEach(function (d) {
      var path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
    });
    return svg;
  }

  function openModal(formId, opt) {
    // Focus goes back to the button that opened it when the popup closes.
    var opener = document.activeElement;
    var overlay = document.createElement("div");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Donation form");
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:2147483646;background:rgba(15,17,20,.55);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:5vh 12px;";
    var box = document.createElement("div");
    box.style.cssText = "position:relative;width:100%;max-width:" + (opt.max === "480px" ? "480px" : "860px") + ";background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.35);";
    var close = document.createElement("button");
    close.type = "button";
    close.setAttribute("aria-label", "Close");
    close.appendChild(closeIcon());
    close.style.cssText = "position:absolute;top:8px;right:10px;z-index:1;border:0;background:transparent;padding:6px;line-height:0;cursor:pointer;color:#555;";
    function dismiss() {
      document.removeEventListener("keydown", onKey);
      overlay.remove();
      if (opener && opener.focus) opener.focus();
    }
    function onKey(e) { if (e.key === "Escape") dismiss(); }
    close.addEventListener("click", dismiss);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) dismiss(); });
    document.addEventListener("keydown", onKey);
    box.appendChild(close);
    var f = makeFrame(formId, { query: opt.query, max: "none", margin: "0 auto" });
    box.appendChild(makeStatus(f, formId, { max: "none" }));
    box.appendChild(f);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    close.focus();
  }

  function init(root) {
    var nodes = (root || document).querySelectorAll("[data-edonating-form]:not([data-edonating-ready])");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var id = el.getAttribute("data-edonating-form");
      if (!id) continue;
      el.setAttribute("data-edonating-ready", "1");
      if (el.getAttribute("data-mode") === "button") mountButton(el, id);
      else mountInline(el, id);
    }
  }

  window.addEventListener("message", function (e) {
    if (e.origin !== ORIGIN || !e.data || typeof e.data !== "object") return;
    for (var i = 0; i < frames.length; i++) {
      if (frames[i].contentWindow !== e.source) continue;
      // A height no form can have (measured before it was laid out) is ignored, so the frame never collapses or jumps.
      if (e.data.type === "edonating:resize" && !(e.data.height >= 100)) continue;
      if (!frames[i].__edonatingOk) {
        // The form is up: drop the loading line, and show the frame again if it had been given up on.
        frames[i].__edonatingOk = true;
        frames[i].style.display = "block";
        if (frames[i].__edonatingStatus) frames[i].__edonatingStatus.remove();
        if (frames[i].__edonatingSkeleton) {
          frames[i].__edonatingSkeleton.remove();
          frames[i].__edonatingSkeleton = null;
          frames[i].style.position = "static";
          frames[i].style.visibility = "visible";
        }
        // More than 3 seconds from placing the form to it showing: tell edonating (the page and how long only), so a
        // slow page can be looked at before donors give up on it.
        var took = frames[i].__edonatingStart ? Date.now() - frames[i].__edonatingStart : 0;
        if (took > 3000) {
          try {
            var slow = JSON.stringify({ form: frames[i].__edonatingId, page: location.origin + location.pathname, event: "slow", ms: took });
            if (navigator.sendBeacon) navigator.sendBeacon(ORIGIN + "/api/embed-log", new Blob([slow], { type: "text/plain" }));
          } catch (err) {}
        }
      }
      if (e.data.type === "edonating:resize" && e.data.height > 0) {
        frames[i].style.height = Math.min(Math.ceil(e.data.height), 2000) + "px";
        try { localStorage.setItem("edonating:h:" + frames[i].__edonatingId, String(Math.min(Math.ceil(e.data.height), 2000))); } catch (err) {}
      }
      if (e.data.type === "edonating:step" && frames[i].getBoundingClientRect().top < 0) {
        frames[i].scrollIntoView({ block: "start", behavior: "smooth" });
      }
      if (e.data.type === "edonating:donated") {
        frames[i].dispatchEvent(new CustomEvent("edonating:donated", { bubbles: true, detail: { amount: e.data.amount } }));
      }
    }
  });

  window.edonating = { init: init };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { init(); });
  else init();
})();
