// Fix tabs for "Break it" blocks.
//
// A ```rust,fix block whose first line is `// fix: <label>` attaches to the
// playground block directly above it. The fix blocks are hidden and replaced
// by a tab bar; clicking a tab loads that code into the editor and runs it.
// Changes against the original code are shown in the editor and/or in a diff
// panel, switchable from the menu bar.
(function () {
    "use strict";

    if (!window.ace) return;

    const Range = ace.require("ace/range").Range;
    const LABEL_LINE = /^\s*\/\/\s*fix:\s*(.+)\n/;
    const PREFS_KEY = "playbook-diff-prefs";
    const DEFAULT_PREFS = { inline: true, panel: true };
    const CONTEXT_LINES = 1;

    // ---------- preferences ----------

    function loadPrefs() {
        try {
            return Object.assign({}, DEFAULT_PREFS, JSON.parse(localStorage.getItem(PREFS_KEY) || "{}"));
        } catch (e) {
            return Object.assign({}, DEFAULT_PREFS);
        }
    }

    function savePrefs(prefs) {
        try {
            localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
        } catch (e) {
            // Storage unavailable: the choice just won't persist.
        }
    }

    function applyPrefs(prefs) {
        document.documentElement.classList.toggle("fix-inline-off", !prefs.inline);
        document.documentElement.classList.toggle("fix-panel-off", !prefs.panel);
    }

    // ---------- diff ----------

    function normalize(code) {
        return code.replace(/\s+$/, "");
    }

    // Line-level LCS diff. Returns [{type: "same"|"del"|"add", text, row}],
    // where `row` is the line index in the new text (for "del", the row it precedes).
    function diffLines(oldLines, newLines) {
        const n = oldLines.length;
        const m = newLines.length;
        const lcs = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
        for (let i = n - 1; i >= 0; i--) {
            for (let j = m - 1; j >= 0; j--) {
                lcs[i][j] = oldLines[i] === newLines[j]
                    ? lcs[i + 1][j + 1] + 1
                    : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
            }
        }
        const ops = [];
        let i = 0;
        let j = 0;
        while (i < n || j < m) {
            if (i < n && j < m && oldLines[i] === newLines[j]) {
                ops.push({ type: "same", text: newLines[j], row: j });
                i++;
                j++;
            } else if (j >= m || (i < n && lcs[i + 1][j] >= lcs[i][j + 1])) {
                ops.push({ type: "del", text: oldLines[i], row: j });
                i++;
            } else {
                ops.push({ type: "add", text: newLines[j], row: j });
                j++;
            }
        }
        return ops;
    }

    // Within each run of changes, pair the k-th removed line with the k-th added
    // line and mark the characters that differ (common prefix/suffix trimmed).
    function markChangedChars(ops) {
        let k = 0;
        while (k < ops.length) {
            if (ops[k].type === "same") {
                k++;
                continue;
            }
            const run = [];
            while (k < ops.length && ops[k].type !== "same") run.push(ops[k++]);
            const dels = run.filter((op) => op.type === "del");
            const adds = run.filter((op) => op.type === "add");
            for (let p = 0; p < Math.min(dels.length, adds.length); p++) {
                const a = dels[p].text;
                const b = adds[p].text;
                let start = 0;
                while (start < a.length && start < b.length && a[start] === b[start]) start++;
                let end = 0;
                while (end < a.length - start && end < b.length - start
                    && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
                dels[p].chars = [start, a.length - end];
                adds[p].chars = [start, b.length - end];
            }
        }
        return ops;
    }

    // ---------- in-editor highlights ----------

    function clearEditorMarks(state) {
        const session = state.editor.getSession();
        state.markerIds.forEach((id) => session.removeMarker(id));
        state.gutterRows.forEach(([row, cls]) => session.removeGutterDecoration(row, cls));
        state.markerIds = [];
        state.gutterRows = [];
    }

    function drawEditorMarks(state, ops) {
        clearEditorMarks(state);
        const session = state.editor.getSession();
        const lastRow = session.getLength() - 1;
        for (const op of ops) {
            if (op.type === "add") {
                state.markerIds.push(session.addMarker(new Range(op.row, 0, op.row, 1), "fix-line-added", "fullLine"));
                if (op.chars && op.chars[1] > op.chars[0]) {
                    const range = new Range(op.row, op.chars[0], op.row, op.chars[1]);
                    state.markerIds.push(session.addMarker(range, "fix-chars-added", "text"));
                }
            } else if (op.type === "del" && !op.chars) {
                const row = Math.min(op.row, lastRow);
                const cls = op.row > lastRow ? "fix-removed-below" : "fix-removed-above";
                session.addGutterDecoration(row, cls);
                state.gutterRows.push([row, cls]);
            }
        }
    }

    // ---------- diff panel ----------

    function lineElement(op) {
        const line = document.createElement("div");
        line.className = "fix-diff-" + op.type;
        const sign = { same: " ", del: "-", add: "+" }[op.type];
        line.append(sign + " ");
        if (op.chars && op.chars[1] > op.chars[0]) {
            const changed = document.createElement("span");
            changed.className = "fix-diff-chars";
            changed.textContent = op.text.slice(op.chars[0], op.chars[1]);
            line.append(op.text.slice(0, op.chars[0]), changed, op.text.slice(op.chars[1]));
        } else {
            line.append(op.text);
        }
        return line;
    }

    function drawPanel(state, ops) {
        const panel = state.panel;
        panel.replaceChildren();
        const keep = ops.map((op, idx) => op.type !== "same" || ops
            .slice(Math.max(0, idx - CONTEXT_LINES), idx + CONTEXT_LINES + 1)
            .some((near) => near.type !== "same"));
        let skipped = false;
        ops.forEach((op, idx) => {
            if (!keep[idx]) {
                skipped = true;
                return;
            }
            if (skipped && panel.childElementCount) {
                const gap = document.createElement("div");
                gap.className = "fix-diff-gap";
                gap.textContent = "  ...";
                panel.append(gap);
            }
            skipped = false;
            panel.append(lineElement(op));
        });
        panel.hidden = !ops.some((op) => op.type !== "same");
    }

    // ---------- tabs ----------

    function setActiveTab(state, activeIndex) {
        state.buttons.forEach((button, idx) => button.classList.toggle("active", idx === activeIndex));
    }

    function refresh(state) {
        const code = normalize(state.editor.getValue());
        let active = state.variants.findIndex((variant) => variant.code === code);
        if (active < 0) {
            state.mine = code;
            state.mineButton.hidden = false;
            active = state.buttons.length - 1;
        }
        setActiveTab(state, active);
        const ops = markChangedChars(diffLines(state.variants[0].code.split("\n"), code.split("\n")));
        drawEditorMarks(state, ops);
        drawPanel(state, ops);
    }

    function load(state, code) {
        state.editor.setValue(code, -1);
        state.editor.clearSelection();
        const play = state.pre.querySelector(".play-button");
        if (play) play.click();
    }

    function makeButton(label, onClick) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.addEventListener("click", onClick);
        return button;
    }

    function setUpBlock(pre, fixes) {
        const code = pre.querySelector("code");
        const editor = ace.edit(code);
        const baseLabel = code.classList.contains("compile_fail") ? "Broken" : "Original";
        const state = {
            pre,
            editor,
            variants: [{ label: baseLabel, code: normalize(editor.originalCode) }].concat(fixes),
            mine: null,
            markerIds: [],
            gutterRows: [],
        };

        const bar = document.createElement("div");
        bar.className = "fix-tabs";
        state.buttons = state.variants.map((variant, idx) =>
            makeButton(idx === 0 ? baseLabel : "Fix: " + variant.label, () => load(state, variant.code)));
        state.mineButton = makeButton("Mine", () => load(state, state.mine));
        state.mineButton.hidden = true;
        state.buttons.push(state.mineButton);
        bar.append(...state.buttons);
        pre.before(bar);

        state.panel = document.createElement("div");
        state.panel.className = "fix-diff";
        state.panel.hidden = true;
        code.after(state.panel);

        let timer = null;
        editor.getSession().on("change", () => {
            clearTimeout(timer);
            timer = setTimeout(() => refresh(state), 120);
        });
        refresh(state);
    }

    // Group each run of fix blocks with the playground block directly above it.
    function collectFixGroups() {
        const groups = new Map();
        document.querySelectorAll("pre > code.fix").forEach((fixCode) => {
            const fixPre = fixCode.parentElement;
            fixPre.classList.add("fix-source");
            let base = fixPre.previousElementSibling;
            while (base && base.classList.contains("fix-source")) base = base.previousElementSibling;
            const baseCode = base && base.matches("pre.playground") ? base.querySelector("code.editable") : null;
            if (!baseCode) {
                console.warn("fix block is not directly after an editable playground block:", fixPre);
                return;
            }
            const text = fixCode.textContent;
            const match = text.match(LABEL_LINE);
            const label = match ? match[1].trim() : "fix " + ((groups.get(base) || []).length + 1);
            const fixes = groups.get(base) || [];
            fixes.push({ label, code: normalize(match ? text.slice(match[0].length) : text) });
            groups.set(base, fixes);
        });
        return groups;
    }

    // ---------- menu bar toggle ----------

    function checkbox(label, checked, onChange) {
        const row = document.createElement("label");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = checked;
        input.addEventListener("change", () => onChange(input.checked));
        row.append(input, " " + label);
        return row;
    }

    function addMenuToggle(prefs) {
        const host = document.querySelector("#mdbook-menu-bar .right-buttons");
        if (!host) return;
        const wrapper = document.createElement("div");
        wrapper.className = "fix-prefs";
        const button = document.createElement("button");
        button.type = "button";
        button.className = "icon-button fix-prefs-button";
        button.title = "How fixes show changes";
        button.textContent = "diff";
        const menu = document.createElement("div");
        menu.className = "fix-prefs-menu";
        menu.hidden = true;
        const update = (key) => (value) => {
            prefs[key] = value;
            applyPrefs(prefs);
            savePrefs(prefs);
        };
        menu.append(
            checkbox("Highlight changes in editor", prefs.inline, update("inline")),
            checkbox("Show diff panel", prefs.panel, update("panel")),
        );
        button.addEventListener("click", (event) => {
            event.stopPropagation();
            menu.hidden = !menu.hidden;
        });
        document.addEventListener("click", (event) => {
            if (!wrapper.contains(event.target)) menu.hidden = true;
        });
        wrapper.append(button, menu);
        host.prepend(wrapper);
    }

    // ---------- start ----------

    const groups = collectFixGroups();
    if (groups.size === 0) return;
    const prefs = loadPrefs();
    applyPrefs(prefs);
    addMenuToggle(prefs);
    groups.forEach((fixes, pre) => setUpBlock(pre, fixes));
})();
