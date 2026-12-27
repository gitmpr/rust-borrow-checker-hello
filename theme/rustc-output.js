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

    // Runs of drawing characters from the previous underline line, as
    // [{start, end, cls}]. A `|`, `_` or wrapped label below takes the color of
    // whatever sits in the same column above it.
    function classAt(runs, column) {
        const hit = runs.find((r) => column >= r.start && column < r.end);
        return hit ? hit.cls : null;
    }

    function firstMarkerClass(tokens, from) {
        for (let k = from; k < tokens.length; k++) {
            const cls = MARKER_CLASS[tokens[k][0][0]];
            if (cls) return cls;
        }
        return null;
    }

    // An underline line after the gutter, such as `   ^^^^ value used here`,
    // `  ---- moved here`, `       |`, `  _____|  label`, ` |_____- label`, or a
    // wrapped label hanging under a `|`. Drawing characters come first, then the label.
    function colorMarkLine(rest, state) {
        const labelStart = rest.search(/[^\s|_^\-+~]/);
        const prefix = labelStart < 0 ? rest : rest.slice(0, labelStart);
        const label = labelStart < 0 ? "" : rest.slice(labelStart);
        const tokens = [...prefix.matchAll(/\^+|-+|\++|~+|_+|\|/g)];

        if (tokens.length === 0) {
            const cls = label ? classAt(state.runs, labelStart) : null;
            state.runs = [];
            return cls ? prefix + span(cls, label) : null;
        }

        const runs = [];
        let html = "";
        let pos = 0;
        let lastClass = null;
        tokens.forEach((token, k) => {
            const run = token[0];
            const col = token.index;
            let cls = MARKER_CLASS[run[0]];
            if (!cls && col <= 1 && state.span) cls = state.span;
            if (!cls) cls = classAt(state.runs, col) || firstMarkerClass(tokens, k) || lastClass || "rustc-gutter";
            lastClass = cls;
            runs.push({ start: col, end: col + run.length, cls });
            html += prefix.slice(pos, col) + span(cls, run);
            pos = col + run.length;
        });
        html += prefix.slice(pos);
        if (label) html += span(classAt(state.runs, labelStart) || lastClass, label);

        if (/_/.test(prefix)) {
            // ` |_____-` closes a multi-line span; `  _____|` opens one.
            state.span = /^\s?\|_/.test(prefix) ? null : lastClass;
        }
        state.runs = runs;
        return html;
    }

    // A numbered source line. Inside a multi-line span, only the span's leading
    // `|` (or the `/` that starts it) is colored; the code itself stays plain.
    function colorSourceLine(rest, state) {
        state.runs = [];
        const m = rest.match(/^( )([|\/])( .*)?$/);
        if (!m) return null;
        if (m[2] === "/") state.span = state.span || "rustc-gutter";
        if (!state.span) return null;
        return m[1] + span(state.span, m[2]) + (m[3] || "");
    }

    function colorLine(line, state) {
        const headline = colorHeadline(line);
        if (headline) return headline;

        let m = line.match(/^(\s*(?:--&gt;|:::))(.*)$/);
        if (m) return span("rustc-gutter", m[1]) + m[2];

        m = line.match(/^(\s*)(=)(\s*)(note|help)(:)(.*)$/);
        if (m) return m[1] + span("rustc-gutter", m[2]) + m[3] + span("rustc-title", m[4] + m[5]) + m[6];

        m = line.match(/^(\s*\d*\s*\|)(.*)$/);
        if (m) {
            const colored = /\d/.test(m[1]) ? colorSourceLine(m[2], state) : colorMarkLine(m[2], state);
            return span("rustc-gutter", m[1]) + (colored ?? m[2]);
        }
        state.runs = [];
        state.span = null;

        m = line.match(/^(\s*)(Compiling|Finished|Running)(\s.*)$/);
        if (m) return m[1] + span("rustc-cargo", m[2]) + m[3];

        if (/^\s*\.\.\.\s*$/.test(line)) return span("rustc-gutter", line);
        return line;
    }

    function render(block) {
        // mdBook assigns `innerText`, which stores newlines as <br> elements.
        // `textContent` drops those, so read back through `innerText`.
        // Skip blocks we already colored. Decide this from the DOM, not from the
        // text: mdBook writes the same output back as plain text when a tab is
        // revisited, and that must be colored again.
        if (block.querySelector("[class^='rustc-']")) return;
        const text = block.innerText ?? block.textContent;
        if (!/^(error|warning)(\[E\d{4}\])?:/m.test(text)) return;
        const state = { runs: [], span: null };
        const html = text.split("\n").map((l) => colorLine(escapeHtml(l), state)).join("\n");
        block.innerHTML = linkErrorCodes(html);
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
