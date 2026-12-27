// Turns <abbr title="..."> into an instant, theme-styled tooltip (see tooltips.css).
//
// The bubble is a single position: fixed element, so it never changes the page
// height (an absolutely positioned bubble near the bottom made the page scroll,
// which moved the pointer off the term and made it flicker). It opens below the
// term, or above when there is no room below, and stays inside the viewport.
(function () {
    "use strict";

    const terms = document.querySelectorAll("abbr[title]");
    if (terms.length === 0) return;

    const MARGIN = 6;
    const bubble = document.createElement("div");
    bubble.className = "tooltip-bubble";
    bubble.id = "tooltip-bubble";
    bubble.setAttribute("role", "tooltip");
    bubble.hidden = true;
    document.body.append(bubble);

    function show(term) {
        bubble.textContent = term.dataset.tip;
        bubble.hidden = false;
        term.setAttribute("aria-describedby", bubble.id);
        const anchor = term.getBoundingClientRect();
        const box = bubble.getBoundingClientRect();
        let top = anchor.bottom + MARGIN;
        if (top + box.height > window.innerHeight - MARGIN && anchor.top - MARGIN - box.height >= MARGIN) {
            top = anchor.top - MARGIN - box.height;
        }
        const left = Math.max(MARGIN, Math.min(anchor.left, window.innerWidth - box.width - MARGIN));
        bubble.style.top = top + "px";
        bubble.style.left = left + "px";
    }

    function hide(term) {
        bubble.hidden = true;
        if (term) term.removeAttribute("aria-describedby");
    }

    terms.forEach((term) => {
        term.dataset.tip = term.title;
        term.removeAttribute("title");
        term.tabIndex = 0;
        term.addEventListener("mouseenter", () => show(term));
        term.addEventListener("mouseleave", () => hide(term));
        term.addEventListener("focus", () => show(term));
        term.addEventListener("blur", () => hide(term));
    });
    window.addEventListener("scroll", () => hide(document.activeElement), true);
})();
