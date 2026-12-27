// Turns <abbr title="..."> into an instant, theme-styled tooltip (see tooltips.css).
// The native title is removed so the browser's own tooltip doesn't appear too;
// tabindex makes it reachable by keyboard and by tapping on touch screens.
(function () {
    "use strict";
    document.querySelectorAll("abbr[title]").forEach((abbr) => {
        abbr.dataset.tip = abbr.title;
        abbr.setAttribute("aria-label", abbr.textContent + ": " + abbr.title);
        abbr.removeAttribute("title");
        abbr.tabIndex = 0;
    });
})();
