(function () {
  if (window.__EGOSA_LEGAL_WIDGET_LOADED__) return;
  window.__EGOSA_LEGAL_WIDGET_LOADED__ = true;

  var scriptEl = document.currentScript;
  var baseUrl = scriptEl
    ? new URL(scriptEl.src).origin
    : window.location.origin;

  var iframe = document.createElement("iframe");
  iframe.src = baseUrl + "/embed";
  iframe.title = "Egosa Legal Virtual Assistant";
  iframe.allow = "clipboard-write";
  iframe.style.position = "fixed";
  iframe.style.bottom = "0";
  iframe.style.right = "0";
  iframe.style.border = "none";
  iframe.style.zIndex = "2147483647";
  iframe.style.background = "transparent";
  iframe.style.width = "460px";
  iframe.style.height = "710px";
  iframe.style.maxWidth = "100vw";
  iframe.style.maxHeight = "100vh";
  iframe.style.transition = "width 0.2s ease, height 0.2s ease";

  // Start minimized if desired via data-start-minimized="true"
  var startMinimized =
    scriptEl && scriptEl.getAttribute("data-start-minimized") === "true";

  function applySize(isOpen, isModal) {
    if (isModal) {
      iframe.style.width = "100vw";
      iframe.style.height = "100vh";
      return;
    }
    if (isOpen) {
      iframe.style.width = window.innerWidth < 500 ? "100vw" : "460px";
      iframe.style.height = window.innerWidth < 500 ? "100vh" : "710px";
    } else {
      iframe.style.width = "295px";
      iframe.style.height = "92px";
    }
  }

  applySize(!startMinimized, false);

  window.addEventListener("message", function (event) {
    if (!event.data || typeof event.data !== "object") return;
    if (event.data.type === "EGOSA_WIDGET_RESIZE") {
      applySize(Boolean(event.data.open), false);
    } else if (event.data.type === "EGOSA_WIDGET_MODAL") {
      applySize(true, Boolean(event.data.open));
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      document.body.appendChild(iframe);
    });
  } else {
    document.body.appendChild(iframe);
  }
})();
