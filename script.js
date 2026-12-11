// Portfolio Data
// `categories` drives the filter tabs (all / ai / web / data); a project can carry more than one.
// `stats` are badge figures taken from the CV: { value, label }; the first number in `value` counts up.
const portfolioItems = [
    {
        id: 1,
        title: "FutStats \u2014 Computer-Vision Futsal Analytics",
        categories: ["ai"],
        icon: "fas fa-futbol",
        description: "Upload a raw futsal match video, get back a tactical dashboard: possession splits, positional heatmaps, pass networks and an annotated tracked-player video. Detection is a YOLOv8 model I trained on a dataset I built myself \u2014 498 hand-labeled frames, 3,738 annotations \u2014 reaching mAP@50 of 92%. ByteTrack maintains player identity across frames. 2nd runner-up, IIMS x Perception International Hackathon.",
        stack: "Python \u00b7 YOLOv8 \u00b7 ByteTrack \u00b7 OpenCV \u00b7 scikit-learn \u00b7 FastAPI \u00b7 ffmpeg",
        stats: [
            { value: "92%", label: "mAP@50" },
            { value: "2nd", label: "Runner-Up" },
            { value: "498", label: "labelled frames" }
        ],
        repo: "https://github.com/NishanMaharjan5/Futstats"
    },
    {
        id: 5,
        title: "Nabil Bank RAG Assistant",
        categories: ["ai"],
        icon: "fas fa-comments",
        description: "A question-answering assistant over a bank's public website that answers with citations or says when the site doesn't cover something. Built with a frozen evaluation set, pre-registered experiments and my own hand grading, including catching an AI judge that overstated accuracy.",
        stats: [
            { value: "43/46", label: "right page in top 5" },
            { value: "76%", label: "hand-graded correct" },
            { value: "~3 s", label: "per answer" }
        ],
        stack: "Python \u00b7 FastAPI \u00b7 RAG \u00b7 sentence-transformers \u00b7 Cross-encoder \u00b7 Groq API \u00b7 Ollama \u00b7 Docker \u00b7 pytest \u00b7 GitHub Actions",
        note: "Independent project, not affiliated with Nabil Bank.",
        repo: "https://github.com/NishanMaharjan5/nabil-rag"
    },
    {
        id: 2,
        title: "Automated Assignment Grading & Feedback System",
        categories: ["ai", "web"],
        icon: "fas fa-graduation-cap",
        description: "Teachers write a rubric; a fine-tuned DistilBERT model proposes a score for each criterion and a teacher approves or overrides it before any student sees a grade. Scores QWK 0.841 on the public ASAP-AES benchmark \u2014 statistically indistinguishable from a second human rater \u2014 against 0.765 for a Sentence-BERT + Ridge baseline. Python code submissions are executed inside an OS-level sandbox with no file or network access.",
        stack: "PyTorch \u00b7 Hugging Face Transformers \u00b7 Flask \u00b7 PostgreSQL \u00b7 React (Vite)",
        stats: [
            { value: "0.841", label: "QWK" },
            { value: "~136 ms", label: "per essay" }
        ],
        repo: "https://github.com/NishanMaharjan5/grading-system"
    },
    {
        id: 3,
        title: "Receipt OCR Expense Tracker",
        categories: ["web", "ai"],
        icon: "fas fa-receipt",
        description: "Photograph a receipt and get a parsed, categorised expense. A two-stage OCR pipeline (OpenCV preprocessing, then EasyOCR extraction, then rule-based parsing) scores its own confidence and flags extractions it doesn't trust. Adds budget-vs-actual tracking, a trip-budget tracker, and a Plotly analytics dashboard with spending-pace projection.",
        stack: "FastAPI \u00b7 MongoDB \u00b7 React 19 \u00b7 EasyOCR \u00b7 OpenCV \u00b7 PyTorch \u00b7 Docker",
        repo: "https://github.com/NishanMaharjan5/Smart-Receipt-Analyzer"
    },
    {
        id: 4,
        title: "Telco Customer Churn Analysis",
        categories: ["data"],
        icon: "fas fa-chart-pie",
        description: "End-to-end churn study across 7,043 telecom customers. A Logistic Regression classifier (79.3% accuracy, 57.3% F1) predicts churn, and K-Means segmentation surfaced four customer groups \u2014 including an \u201cAt-Risk New High-Spenders\u201d segment churning at 48.3%. Explorable through an interactive ipywidgets dashboard.",
        stack: "Python \u00b7 scikit-learn \u00b7 Pandas \u00b7 NumPy \u00b7 Matplotlib \u00b7 Seaborn \u00b7 ipywidgets",
        stats: [
            { value: "79.3%", label: "accuracy" },
            { value: "4", label: "segments" }
        ],
        repo: "https://github.com/NishanMaharjan5/customer-churn-analysis-ml"
    }
];

// Display labels for the category keys above
const categoryLabels = {
    ai: "AI & ML",
    web: "Web",
    data: "Data"
};

// =====================================================================
// Interface (Liquid Glass redesign). Content lives in the data above;
// everything below only renders and animates it.
// =====================================================================

// Font Awesome class names in the data map to inline SVG sprite ids (index.htm).
const projectIcons = {
    "fas fa-futbol": "i-ball",
    "fas fa-comments": "i-messages",
    "fas fa-graduation-cap": "i-cap",
    "fas fa-receipt": "i-receipt",
    "fas fa-chart-pie": "i-pie"
};


const root = document.documentElement;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
// Autoplaying motion (role rotation, count-ups) stops for reduced motion AND for the pause button.
const autoplayAllowed = () => !reducedMotion.matches && !root.classList.contains("motion-paused");

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const svgIcon = id => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
const store = (key, value) => { try { localStorage.setItem(key, value); } catch (e) { /* storage blocked */ } };
const stored = key => { try { return localStorage.getItem(key); } catch (e) { return null; } };

// Same damped spring as --ease-spring in style.css (zeta 0.78, settled by t = 1).
const spring = (() => {
    const zeta = 0.78, zw = -Math.log(0.004), wd = (zw / zeta) * Math.sqrt(1 - zeta * zeta);
    return t => 1 - Math.exp(-zw * t) * (Math.cos(wd * t) + (zw / wd) * Math.sin(wd * t));
})();

// ---------- Theme ----------
function initTheme() {
    const btn = document.querySelector(".theme-toggle");
    const meta = document.querySelector('meta[name="theme-color"]');
    const sync = () => {
        const dark = root.dataset.theme === "dark";
        btn.setAttribute("aria-pressed", String(dark));
        meta.setAttribute("content", dark ? "#1A1512" : "#F9F2E4");
    };
    btn.addEventListener("click", () => {
        root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
        store("theme", root.dataset.theme);
        sync();
    });
    // Follow the OS setting until the visitor picks a theme themselves.
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", e => {
        if (!stored("theme")) { root.dataset.theme = e.matches ? "dark" : "light"; sync(); }
    });
    sync();
}

// ---------- Navigation ----------
function initNav() {
    const nav = document.querySelector(".nav");
    const menuBtn = nav.querySelector(".nav__menu-btn");
    const indicator = nav.querySelector(".nav__indicator");
    const desktop = window.matchMedia("(min-width: 860px)");
    const pairs = [...nav.querySelectorAll(".nav__links a")]
        .map(link => ({ link, section: document.querySelector(link.hash) }))
        .filter(p => p.section);
    let active = null;

    // Condense the pill once the page has scrolled.
    let condensed = null;
    const onScroll = () => {
        const c = window.scrollY > 24;
        if (c !== condensed) { condensed = c; nav.classList.toggle("is-condensed", c); }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Sliding active indicator (desktop pill only).
    function placeIndicator(animate = true) {
        if (!active || !desktop.matches) { indicator.classList.remove("is-visible"); return; }
        const jump = !animate || !indicator.classList.contains("is-visible");
        if (jump) indicator.classList.add("no-anim");
        indicator.style.setProperty("--x", active.offsetLeft + "px");
        indicator.style.setProperty("--w", active.offsetWidth + "px");
        indicator.classList.add("is-visible");
        if (jump) { void indicator.offsetWidth; indicator.classList.remove("no-anim"); }
    }

    function setActive(link) {
        if (link === active) return;
        if (active) active.removeAttribute("aria-current");
        active = link;
        if (link) link.setAttribute("aria-current", "true");
        placeIndicator();
    }

    // Scroll spy: the section crossing a thin band ~40% down the viewport is current.
    const onScreen = new Set();
    const spy = new IntersectionObserver(entries => {
        entries.forEach(e => (e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target)));
        const current = pairs.filter(p => onScreen.has(p.section)).pop();
        setActive(current ? current.link : null);
    }, { rootMargin: "-40% 0px -55% 0px" });
    pairs.forEach(p => spy.observe(p.section));

    // Mobile menu
    const setMenu = open => {
        nav.classList.toggle("is-open", open);
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
    pairs.forEach(p => p.link.addEventListener("click", () => setMenu(false)));
    document.addEventListener("click", e => { if (!nav.contains(e.target)) setMenu(false); });
    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); }
    });
    desktop.addEventListener("change", () => { setMenu(false); placeIndicator(false); });

    let resizeFrame = 0;
    window.addEventListener("resize", () => {
        cancelAnimationFrame(resizeFrame);
        resizeFrame = requestAnimationFrame(() => placeIndicator(false));
    });
    // Link widths change once Inter replaces the fallback font.
    if (document.fonts) document.fonts.ready.then(() => placeIndicator(false));
}

// ---------- Hero: rotating role line + pause control ----------
function initRoles() {
    const line = document.querySelector(".hero__role");
    const roles = [...line.querySelectorAll(".role")];
    const toggle = line.querySelector(".motion-toggle");
    let index = 0;
    let held = false;

    const syncToggle = () => toggle.setAttribute("aria-pressed", String(root.classList.contains("motion-paused")));
    toggle.addEventListener("click", () => {
        const paused = root.classList.toggle("motion-paused");
        store("motion", paused ? "paused" : "running");
        syncToggle();
    });
    syncToggle();

    // Hold the current role while the visitor points at or focuses the line.
    line.addEventListener("pointerenter", () => { held = true; });
    line.addEventListener("pointerleave", () => { held = false; });
    line.addEventListener("focusin", () => { held = true; });
    line.addEventListener("focusout", () => { held = false; });

    setInterval(() => {
        if (held || document.hidden || !autoplayAllowed()) return;
        roles.forEach(r => r.classList.remove("is-leaving"));
        roles[index].classList.replace("is-active", "is-leaving");
        index = (index + 1) % roles.length;
        roles[index].classList.add("is-active");
    }, 2600);
}

// ---------- Stat badges ----------
// Which values count up: "43/46" (43), "92%", "0.841" (keeps 3 decimals), "~136 ms", "~3 s".
// Anything else ("2nd") is shown as written.
function countable(value) {
    const m = value.match(/^(~?)(\d+(?:\.\d+)?)(%|\/\d+|\s(?:s|ms))?$/);
    if (!m) return null;
    return { prefix: m[1], num: m[2], decimals: (m[2].split(".")[1] || "").length, suffix: m[3] || "" };
}

function statHTML({ value, label }) {
    const c = countable(value);
    const shown = c && autoplayAllowed() ? c.prefix + (0).toFixed(c.decimals) + c.suffix : value;
    const data = c ? ` data-count data-prefix="${esc(c.prefix)}" data-num="${c.num}" data-decimals="${c.decimals}" data-suffix="${esc(c.suffix)}"` : "";
    return `<li class="stat">
        <span class="stat__value"><span class="stat__ghost" aria-hidden="true">${esc(value)}</span><span aria-hidden="true"${data}>${esc(shown)}</span><span class="sr-only">${esc(value)}</span></span>
        <span class="stat__label">${esc(label)}</span>
    </li>`;
}

function countUp(el) {
    const { prefix, num, suffix } = el.dataset;
    const decimals = Number(el.dataset.decimals);
    const target = Number(num);
    const show = v => { el.textContent = prefix + v.toFixed(decimals) + suffix; };
    if (!autoplayAllowed()) { show(target); return; }
    const start = performance.now();
    const duration = 1200;
    show(0);
    const frame = now => {
        const t = Math.min(1, (now - start) / duration);
        if (t < 1) {
            show(Math.min(target, spring(t) * target)); // clamp: never display a value past the real one
            requestAnimationFrame(frame);
        } else {
            show(target);
        }
    };
    requestAnimationFrame(frame);
}

// ---------- Project cards ----------
const tagsHTML = item => item.categories.map(c => `<li class="tag">${esc(categoryLabels[c])}</li>`).join("");
const stackOf = item => item.stack.split(" · ");

function cardHTML(item) {
    const stack = stackOf(item);
    const shown = stack.slice(0, 4);
    const more = stack.length - shown.length;
    const repo = item.repo
        ? `<a class="project-card__repo" href="${esc(item.repo)}" target="_blank" rel="noopener">${svgIcon("i-github")}View Repo<span class="sr-only"> for ${esc(item.title)} (opens in a new tab)</span></a>`
        : `<span class="project-card__repo is-pending">${esc(item.repoNote || "")}</span>`;
    return `<article class="project-card glass">
        <div class="project-card__top">
            <span class="icon-tile" aria-hidden="true">${svgIcon(projectIcons[item.icon] || "i-messages")}</span>
            <ul class="tags" role="list">${tagsHTML(item)}</ul>
        </div>
        <h3 class="project-card__title">${esc(item.title)}</h3>
        <p class="project-card__desc">${esc(item.description)}</p>
        ${item.stats ? `<ul class="stats" role="list">${item.stats.map(statHTML).join("")}</ul>` : ""}
        ${item.note ? `<p class="project-card__note">${esc(item.note)}</p>` : ""}
        <ul class="chips" role="list" aria-label="Stack">${shown.map(s => `<li class="chip">${esc(s)}</li>`).join("")}${more > 0 ? `<li class="chip chip--more">+${more}<span class="sr-only"> more</span></li>` : ""}</ul>
        <div class="project-card__foot">
            <button class="project-card__open" type="button" aria-haspopup="dialog" data-project="${item.id}">View details<span class="sr-only">: ${esc(item.title)}</span>${svgIcon("i-arrow-right")}</button>
            ${repo}
        </div>
    </article>`;
}

function renderProjects(openSheet) {
    const grid = document.querySelector(".projects-grid");
    grid.innerHTML = portfolioItems.map((item, i) =>
        `<li data-reveal data-categories="${item.categories.join(" ")}" style="--i:${i % 3}; view-transition-name: project-${item.id}">${cardHTML(item)}</li>`
    ).join("");
    grid.addEventListener("click", e => {
        const btn = e.target.closest(".project-card__open");
        if (btn) openSheet(portfolioItems.find(p => p.id === Number(btn.dataset.project)), btn);
    });
}

// ---------- Segmented project filter ----------
function initFilter() {
    const group = document.querySelector(".segmented");
    const radios = [...group.querySelectorAll("input")];
    const status = document.getElementById("project-count");
    const cards = [...document.querySelectorAll(".projects-grid > li")];

    const apply = value => {
        let shown = 0;
        cards.forEach(li => {
            const match = value === "all" || li.dataset.categories.split(" ").includes(value);
            li.hidden = !match;
            if (match) shown += 1;
        });
        status.textContent = `Showing ${shown} ${shown === 1 ? "project" : "projects"}`;
    };

    group.addEventListener("change", e => {
        group.style.setProperty("--seg", radios.indexOf(e.target)); // slides the thumb
        const update = () => apply(e.target.value);
        // Cards glide to their new places where View Transitions exist; elsewhere the grid just updates.
        if (document.startViewTransition && !reducedMotion.matches) document.startViewTransition(update);
        else update();
    });
}

// ---------- Project sheet ----------
function initSheet() {
    const sheet = document.getElementById("project-sheet");
    const panel = sheet.querySelector(".sheet__panel");
    const head = sheet.querySelector(".sheet__head");
    const phone = window.matchMedia("(max-width: 719.98px)");
    const q = sel => sheet.querySelector(sel);
    let opener = null;
    let closeTimer = 0;

    function fill(item) {
        q(".sheet__head .icon-tile").innerHTML = svgIcon(projectIcons[item.icon] || "i-messages");
        q(".sheet__head .tags").innerHTML = tagsHTML(item);
        q(".sheet__title").textContent = item.title;
        q(".stats").innerHTML = (item.stats || []).map(statHTML).join("");
        q(".sheet__desc").textContent = item.description;
        q(".chips").innerHTML = stackOf(item).map(s => `<li class="chip">${esc(s)}</li>`).join("");
        q(".sheet__note").textContent = item.note || "";
        q(".sheet__actions").innerHTML = item.repo
            ? `<a class="btn btn--primary" href="${esc(item.repo)}" target="_blank" rel="noopener">${svgIcon("i-github")}View Repo<span class="sr-only"> (opens in a new tab)</span></a>`
            : "";
    }

    function open(item, from) {
        if (!item) return;
        clearTimeout(closeTimer);
        opener = from;
        fill(item);
        if (!sheet.open) sheet.showModal();
        const body = q(".sheet__body");
        body.scrollTop = 0; // after showModal: a closed dialog has no layout box to scroll
        // The body holds no links of its own, so when it overflows it takes focus itself: arrow keys can scroll it.
        if (body.scrollHeight > body.clientHeight + 1) body.tabIndex = 0;
        else body.removeAttribute("tabindex");
        void panel.offsetWidth; // flush styles so the entry transition starts from the closed state
        sheet.classList.add("is-open");
        sheet.querySelectorAll("[data-count]").forEach(countUp);
    }

    function close() {
        if (!sheet.open || !sheet.classList.contains("is-open")) return;
        sheet.classList.remove("is-open");
        clearTimeout(closeTimer);
        // Final state is set by the timer, not by transitionend, so an interrupted animation can't strand it.
        closeTimer = setTimeout(() => sheet.close(), reducedMotion.matches ? 0 : 300);
    }

    sheet.addEventListener("close", () => {
        sheet.classList.remove("is-open");
        panel.style.transform = "";
        if (opener && document.contains(opener)) opener.focus();
    });
    sheet.addEventListener("cancel", e => { e.preventDefault(); close(); }); // Esc animates out too
    sheet.addEventListener("click", e => { if (e.target === sheet) close(); }); // tap on the scrim
    q(".sheet__close").addEventListener("click", close);

    // Drag-to-dismiss on phones (the close button and Esc remain the non-drag alternatives).
    let drag = null;
    head.addEventListener("pointerdown", e => {
        if (!phone.matches || e.button !== 0 || e.target.closest("button, a")) return;
        drag = { id: e.pointerId, y0: e.clientY, dy: 0, moved: false, lastY: e.clientY, lastT: e.timeStamp, v: 0 };
        head.setPointerCapture(e.pointerId);
    });
    head.addEventListener("pointermove", e => {
        if (!drag || e.pointerId !== drag.id) return;
        const dy = e.clientY - drag.y0;
        if (!drag.moved && Math.abs(dy) < 6) return; // movement threshold before dragging
        drag.moved = true;
        panel.classList.add("is-dragging");
        drag.dy = dy > 0 ? dy : dy / 4; // rubber-band when pulled upwards
        const dt = e.timeStamp - drag.lastT;
        if (dt > 0) drag.v = (e.clientY - drag.lastY) / dt;
        drag.lastY = e.clientY;
        drag.lastT = e.timeStamp;
        panel.style.transform = `translateY(${drag.dy}px)`;
    });
    const endDrag = e => {
        if (!drag || e.pointerId !== drag.id) return;
        const { dy, v, moved } = drag;
        drag = null;
        if (!moved) return;
        panel.classList.remove("is-dragging");
        panel.style.transform = ""; // the CSS transition continues from where the finger let go
        if (dy > Math.min(140, panel.offsetHeight * 0.25) || v > 0.6) close();
    };
    head.addEventListener("pointerup", endDrag);
    head.addEventListener("pointercancel", endDrag);

    return open;
}

// ---------- Scroll reveal (+ count-up when a card arrives) ----------
// Highlights galleries: thumbnails are tabs. Click, arrow keys (Home/End) or a horizontal
// swipe on the photo switches the slide; the CSS crossfades between them.
function initGalleries() {
    document.querySelectorAll("[data-gallery]").forEach(gallery => {
        const tabs = [...gallery.querySelectorAll('[role="tab"]')];
        const slides = tabs.map(t => document.getElementById(t.getAttribute("aria-controls")));
        const viewport = gallery.querySelector(".gallery__viewport");
        let index = Math.max(0, tabs.findIndex(t => t.getAttribute("aria-selected") === "true"));

        const show = (i, focus = false) => {
            index = (i + tabs.length) % tabs.length;
            tabs.forEach((tab, k) => {
                const on = k === index;
                tab.setAttribute("aria-selected", String(on));
                tab.tabIndex = on ? 0 : -1;
                slides[k].classList.toggle("is-active", on);
                if (on) slides[k].removeAttribute("aria-hidden"); else slides[k].setAttribute("aria-hidden", "true");
            });
            if (focus) tabs[index].focus();
        };

        tabs.forEach((tab, k) => tab.addEventListener("click", () => show(k)));
        gallery.querySelector('[role="tablist"]').addEventListener("keydown", e => {
            const to = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: tabs.length - 1 }[e.key];
            if (to === undefined) return;
            e.preventDefault();
            show(to, true);
        });

        let start = null;
        viewport.addEventListener("pointerdown", e => { if (e.isPrimary) start = { x: e.clientX, y: e.clientY }; });
        viewport.addEventListener("pointercancel", () => { start = null; });
        viewport.addEventListener("pointerup", e => {
            if (!start) return;
            const dx = e.clientX - start.x, dy = e.clientY - start.y;
            start = null;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) show(index + (dx < 0 ? 1 : -1));
        });
    });
}

function initReveal() {
    const els = document.querySelectorAll("[data-reveal]");
    const arrive = el => {
        el.classList.add("is-in");
        el.querySelectorAll("[data-count]").forEach(countUp);
    };
    if (!("IntersectionObserver" in window)) { els.forEach(arrive); return; }
    const io = new IntersectionObserver(entries => entries.forEach(e => {
        if (!e.isIntersecting) return;
        arrive(e.target);
        io.unobserve(e.target);
    }), { rootMargin: "0px 0px -10% 0px", threshold: 0.15 });
    els.forEach(el => io.observe(el));
}

// script.js loads at the end of <body>, so the DOM is ready.
// iOS Safari only shows :active (press) styles once the page listens for touches.
document.addEventListener("touchstart", () => {}, { passive: true });

initTheme();
initNav();
initRoles();
renderProjects(initSheet());
initFilter();
initGalleries();
initReveal();
