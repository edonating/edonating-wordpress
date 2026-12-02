/*! edonating for WordPress 1.0.0 | GPL-2.0-or-later | https://edonating.com
 * Shows edonating donation forms in a frame, sizes the frame to fit, and opens the popup for button mode. */
(function () {
  "use strict";
  if (window.__edonatingLoaded) return;
  window.__edonatingLoaded = true;

  // Set by the plugin (EDONATING_ORIGIN); only an https address, or localhost for testing, is accepted.
  var given = typeof window.edonatingOrigin === "string" ? window.edonatingOrigin : "";
  var ORIGIN = /^(https:\/\/[a-z0-9.-]+|http:\/\/(localhost|127\.0\.0\.1))(:\d+)?$/i.test(given) ? given : "https://edonating.com";
  var frames = [];

  function makeFrame(formId) {
    var f = document.createElement("iframe");
    f.src = ORIGIN + "/f/" + encodeURIComponent(formId) + "?embed=1";
    f.title = "Donation form";
    f.setAttribute("allow", "payment *");
    f.setAttribute("loading", "lazy");
    f.style.cssText = "width:100%;max-width:480px;border:0;display:block;margin:0 auto;height:1300px;background:transparent;color-scheme:normal;";
    frames.push(f);
    return f;
  }

  // A line above the form while it loads. If the form hasn't said hello a few seconds after its frame loads (our
  // server unreachable, or a blocker or firewall stopping the frame), the empty frame is hidden and a link is shown.
  function makeStatus(f, formId) {
    var s = document.createElement("p");
    s.setAttribute("role", "status");
    s.style.cssText = "margin:12px auto;padding:0 36px;max-width:480px;box-sizing:border-box;text-align:center;font:15px/1.5 system-ui,sans-serif;";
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
    el.textContent = "";
    var f = makeFrame(formId);
    el.appendChild(makeStatus(f, formId));
    el.appendChild(f);
  }

  function mountButton(el, formId) {
    var label = el.getAttribute("data-label") || "Donate";
    var given = el.getAttribute("data-color") || "";
    var color = /^#[0-9a-f]{6}$/i.test(given) ? given : "#1d1707";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    btn.style.cssText =
      "background:" + color + ";color:#fff;border:0;border-radius:999px;padding:12px 28px;font:600 15px/1 system-ui,sans-serif;cursor:pointer;";
    btn.addEventListener("click", function () { openModal(formId); });
    el.textContent = "";
    el.appendChild(btn);
  }

  function openModal(formId) {
    // Focus goes back to the button that opened it when the popup closes.
    var opener = document.activeElement;
    var overlay = document.createElement("div");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Donation form");
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:2147483646;background:rgba(15,17,20,.55);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:5vh 12px;";
    var box = document.createElement("div");
    box.style.cssText = "position:relative;width:100%;max-width:480px;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.35);";
    var close = document.createElement("button");
    close.type = "button";
    close.setAttribute("aria-label", "Close");
    close.textContent = "\u00d7";
    close.style.cssText = "position:absolute;top:8px;right:10px;z-index:1;border:0;background:transparent;font-size:26px;line-height:1;cursor:pointer;color:#555;";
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
    var f = makeFrame(formId);
    box.appendChild(makeStatus(f, formId));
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
