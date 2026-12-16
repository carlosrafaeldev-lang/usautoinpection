// Delivery System v2 — shared behaviour: A+ type-size toggle.
// State lives in the widget/app bridge-free page: a single data attribute
// on <html> switches the CSS variable scale (rules.appTypeScale).
(function () {
  var KEY = "usai-text-size";
  function apply(v) {
    document.documentElement.setAttribute("data-text-size", v || "default");
  }
  try { apply(window.localStorage.getItem(KEY) || "default"); }
  catch (e) { apply("default"); }
  document.addEventListener("click", function (ev) {
    var t = ev.target.closest("[data-text-toggle]");
    if (!t) return;
    var cur = document.documentElement.getAttribute("data-text-size");
    var next = cur === "large" ? "default" : "large";
    apply(next);
    try { window.localStorage.setItem(KEY, next); } catch (e) {}
  });
})();
