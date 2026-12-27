// Colors rustc diagnostics in mdBook playground output blocks.
//
// The Rust Playground API returns plain text (rust-lang/rust-playground#900),
// so this recreates rustc's terminal colors with regexes, client side.
(function () {
    "use strict";

    const ERROR_DOCS = "https://doc.rust-lang.org/error_codes/";
    const MARKER_CLASS = { "^": "rustc-error", "-": "rustc-gutter", "+": "rustc-suggest", "~": "rustc-suggest" };

    function escapeHtml(text) {
        return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    function span(cls, html) {
        return `<span class="${cls}">${html}</span>`;
    }

    function linkErrorCodes(html) {
        return html.replace(/\bE\d{4}\b/g, (code) =>
            `<a href="${ERROR_DOCS}${code}.html" target="_blank" rel="noopener">${code}</a>`);
    }

    // `error[E0382]: message`, `warning: message`, `help: ...`, `note: ...`
    function colorHeadline(line) {
        const m = line.match(/^(error|warning|help|note)(\[E\d{4}\])?(:)(.*)$/);
        if (!m) return null;
        const cls = { error: "rustc-error", warning: "rustc-warning", help: "rustc-help", note: "rustc-note" }[m[1]];
        const label = span(cls, m[1] + (m[2] || "") + m[3]);
        const isTitle = m[1] === "error" || m[1] === "warning";
        return label + (isTitle ? span("rustc-title", m[4]) : m[4]);
    }

    // Marker runs from the last underline line, as [{start, end, cls}], so the `|`
    // connectors and wrapped labels hanging below can take the color of the marker above.
    function classAt(runs, column) {
        const hit = runs.find((r) => column >= r.start && column < r.end);
        return hit ? hit.cls : null;
    }

    function colorHanging(rest, runs) {
        if (/^[\s|]+$/.test(rest)) {
            return rest.replace(/\|/g, (bar, col) => span(classAt(runs, col) || "rustc-gutter", bar));
        }
        const m = rest.match(/^(\s*)(.*)$/);
        const cls = classAt(runs, m[1].length);
        return cls ? m[1] + span(cls, m[2]) : null;
    }

    // Underline lines such as `   ^^^^ value used here after move` or `  ---- value moved here`.
    function colorAnnotation(rest, state) {
        const m = rest.match(/^([\s|^\-+~]*[\^\-+~])(.*)$/);
        if (!m || /[A-Za-z0-9]/.test(m[1])) {
            const hanging = state.runs.length ? colorHanging(rest, state.runs) : null;
            if (!hanging) state.runs = [];
            return hanging;
        }
        const runs = [];
        let lastClass = "rustc-gutter";
        const markers = m[1].replace(/\^+|-+|\++|~+|\|/g, (run, col) => {
            const cls = run === "|" ? classAt(state.runs, col) || lastClass : MARKER_CLASS[run[0]];
            if (run !== "|") lastClass = cls;
            runs.push({ start: col, end: col + run.length, cls });
            return span(cls, run);
        });
        state.runs = runs;
        return markers + (m[2] ? span(lastClass, m[2]) : "");
    }

    function colorLine(line, state) {
        const headline = colorHeadline(line);
        if (headline) return headline;

        let m = line.match(/^(\s*(?:--&gt;|:::))(.*)$/);
        if (m) return span("rustc-gutter", m[1]) + m[2];

        m = line.match(/^(\s*)(=)(\s*)(note|help)(:)(.*)$/);
        if (m) return m[1] + span("rustc-gutter", m[2]) + m[3] + span("rustc-title", m[4] + m[5]) + m[6];

        m = line.match(/^(\s*\d*\s*\|)(.*)$/);
        if (m) return span("rustc-gutter", m[1]) + (colorAnnotation(m[2], state) ?? m[2]);
        state.runs = [];

        m = line.match(/^(\s*)(Compiling|Finished|Running)(\s.*)$/);
        if (m) return m[1] + span("rustc-cargo", m[2]) + m[3];

        if (/^\s*\.\.\.\s*$/.test(line)) return span("rustc-gutter", line);
        return line;
    }

    function render(block) {
        // mdBook assigns `innerText`, which stores newlines as <br> elements.
        // `textContent` drops those, so read back through `innerText`.
        const text = block.innerText ?? block.textContent;
        if (block.dataset.rustcRendered === text) return;
        if (!/^(error|warning)(\[E\d{4}\])?:/m.test(text)) return;
        const state = { runs: [] };
        const html = text.split("\n").map((l) => colorLine(escapeHtml(l), state)).join("\n");
        block.innerHTML = linkErrorCodes(html);
        block.dataset.rustcRendered = text;
        block.scrollLeft = 0;
    }

    const observer = new MutationObserver((mutations) => {
        for (const mut of mutations) {
            const node = mut.target.nodeType === Node.TEXT_NODE ? mut.target.parentElement : mut.target;
            const block = node && node.closest ? node.closest("code.result") : null;
            if (block) render(block);
            for (const added of mut.addedNodes) {
                if (added.matches && added.matches("code.result")) render(added);
            }
        }
    });

    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
})();
