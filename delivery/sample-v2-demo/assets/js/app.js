// Delivery System v2 — shared behaviour: A+ type-size toggle
// and the photo stage viewer (main photo + caption + thumbnail strip,
// the delivered app's way of walking a section's photos).
(function () {
  var KEY = "usai-text-size";
  function apply(v) {
    document.documentElement.setAttribute("data-text-size", v || "default");
  }
  try { apply(window.localStorage.getItem(KEY) || "default"); }
  catch (e) { apply("default"); }
  document.addEventListener("click", function (ev) {
    var t = ev.target.closest("[data-text-toggle]");
    if (t) {
      var cur = document.documentElement.getAttribute("data-text-size");
      var next = cur === "large" ? "default" : "large";
      apply(next);
      try { window.localStorage.setItem(KEY, next); } catch (e) {}
      return;
    }
    var th = ev.target.closest("[data-stage-thumb]");
    if (!th) return;
    var stage = th.closest("[data-stage]");
    if (!stage) return;
    var img = stage.querySelector(".stage-img");
    var cap = stage.querySelector(".stage-cap");
    if (img) { img.src = th.getAttribute("data-src"); }
    if (cap) { cap.textContent = th.getAttribute("data-cap") || ""; }
    stage.querySelectorAll("[data-stage-thumb]").forEach(function (b) {
      b.setAttribute("aria-current", b === th ? "true" : "false");
    });
  });
})();
