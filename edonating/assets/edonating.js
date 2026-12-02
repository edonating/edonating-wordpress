/*! edonating for WordPress 1.1.0 | GPL-2.0-or-later | https://edonating.com
 * Shows edonating donation forms in a frame, sizes the frame to fit, and opens the popup for button mode. */
(function () {
  "use strict";
  if (window.__edonatingLoaded) return;
  window.__edonatingLoaded = true;

  // Set by the plugin (EDONATING_ORIGIN); only an https address, or localhost for testing, is accepted.
  var given = typeof window.edonatingOrigin === "string" ? window.edonatingOrigin : "";
  var ORIGIN = /^(https:\/\/[a-z0-9.-]+|http:\/\/(localhost|127\.0\.0\.1))(:\d+)?$/i.test(given) ? given : "https://edonating.com";
  var frames = [];

  // How the page wants the form to look, from data attributes: design, font, layout, accent, hide (passed to the form,
  // which ignores anything it doesn't know), and width and align (used here). Only known words and colours get through.
  var WORDS = { design: /^(soft|outline|bold)$/, font: /^(modern|classic|plain)$/, layout: /^(narrow|wide)$/ };
  var PARTS = /^(title|impact|giftaid|fees|updates)$/;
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
    f.src = ORIGIN + "/f/" + encodeURIComponent(formId) + "?embed=1" + opt.query;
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
        f.style.display = "none";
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

  function mountInline(el, formId) {
    var opt = options(el);
    el.textContent = "";
    var f = makeFrame(formId, opt);
    el.appendChild(makeStatus(f, formId, opt));
    el.appendChild(f);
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
      if (!frames[i].__edonatingOk) {
        // The form is up: drop the loading line, and show the frame again if it had been given up on.
        frames[i].__edonatingOk = true;
        frames[i].style.display = "block";
        if (frames[i].__edonatingStatus) frames[i].__edonatingStatus.remove();
      }
      if (e.data.type === "edonating:resize" && e.data.height > 0) {
        frames[i].style.height = Math.min(Math.ceil(e.data.height), 2000) + "px";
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
