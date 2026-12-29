/* Pencil icon: Feather Icons, Copyright (c) 2013-2023 Cole Bemis.
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
(() => {
    const draftAvailable = ['127.0.0.1', 'derek-mac.local'].includes(location.hostname);
    if (!draftAvailable) return;
    const root = document.createElement('div');
    root.id = 'local-developer-toolbar';
    root.innerHTML = `<style>
      #local-developer-toolbar { position:fixed; bottom:16px; right:16px; z-index:2147483646; font:14px/1.4; font-family:"Inter", sans-serif; color:#172331; }
      @media (max-width:600px) {
        html.ios26-safari body.page-framed #local-developer-toolbar { right:calc(27px + env(safe-area-inset-right, 0px)); bottom:calc(22px + env(safe-area-inset-bottom, 0px)); }
      }
      #local-developer-toolbar button, #local-developer-toolbar a { font-family:"Inter", sans-serif; cursor:pointer; }
      #local-developer-toolbar strong {
        font-size: 18px;
        font-weight: 500;
        line-height: 1.2;
        color: inherit;
      }
      #local-developer-toolbar .dev-toggle { border:0; border-radius:999px; width:44px; height:44px; display:grid; place-items:center; padding:0; background:#1c2834; color:white; box-shadow:0 4px 16px #0005; }
      #local-developer-toolbar .dev-toggle svg { width:22px; height:22px; }
      #local-developer-toolbar .dev-icon svg { width:18px; height:18px; }
      #local-developer-toolbar .dev-panel { position:absolute; bottom:55px; right:0; width:min(360px,calc(100vw - 32px)); max-height:70vh; overflow:auto; background:#f0f0f0; border:1px solid #bcc9d7; border-radius:10px; padding:13px; box-shadow:0 8px 30px #0005; }
      #local-developer-toolbar .dev-panel[hidden], #local-developer-toolbar .dev-editor[hidden], #local-developer-toolbar .dev-backdrop[hidden], #local-developer-toolbar .dev-card[hidden] { display:none; }
      #local-developer-toolbar .dev-panel-header { display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:10px; line-height:1; }
      #local-developer-toolbar .dev-panel-close { display:grid; place-items:center; width:20px; height:20px; border:0; border-radius:50%; padding:0; background:transparent; color:inherit; font-size:20px; line-height:1; }
      #local-developer-toolbar .dev-panel-close:hover { opacity:.7; }
      #local-developer-toolbar .dev-panel-close:focus-visible { outline:2px solid currentColor; }
      #local-developer-toolbar .dev-card { width:100%; display:flex; align-items:center; text-align:left; gap:10px; border:0; border-radius:6px; margin-bottom:8.5px; padding:10px 11px; background:#faf9f9; color:#172331; transition:opacity 150ms ease; }
      #local-developer-toolbar .dev-card:hover:not(:disabled) { opacity:.7; }
      #local-developer-toolbar .dev-card:focus-visible { outline:2px solid currentColor; outline-offset:-2px; }
      #local-developer-toolbar .dev-card:disabled { cursor:not-allowed; opacity:.6; }
      #local-developer-toolbar .dev-appearance { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:6px; }
      #local-developer-toolbar .dev-appearance .dev-card { justify-content:center; gap:4px; padding:10px 4px; }
      #local-developer-toolbar .dev-appearance .dev-card[aria-pressed="true"] { box-shadow:inset 0 0 0 1px currentColor; }
      #local-developer-toolbar .dev-icon { display:grid; place-items:center; flex:0 0 20px; width:20px; height:20px; color:#405264; font-size:18px; line-height:1; transform:translateY(-1px); }
      #local-developer-toolbar .dev-label { font-size:14px; }
      #local-developer-toolbar .dev-status { margin:8.5px 0 2px; color:#172331; font-size:12px; text-align: left; }
      #local-developer-toolbar .dev-about { margin-top:8.5px; padding-top:12px; border-top:1px solid rgba(23, 35, 49, 0.67); text-align:left; }
      #local-developer-toolbar .dev-about strong { display:block; margin-bottom:8px; }
      #local-developer-toolbar .dev-about p { margin:4px 0; font-size:12px; line-height:1.4; }
      #local-developer-toolbar .dev-backdrop { position:fixed; inset:0; z-index:1; background:rgba(0,0,0,0); -webkit-backdrop-filter:blur(0px); backdrop-filter:blur(0px); transition:background-color 200ms ease-in-out, -webkit-backdrop-filter 200ms ease-in-out, backdrop-filter 200ms ease-in-out; }
      #local-developer-toolbar .dev-backdrop.is-open { background:rgba(0,0,0,.2); -webkit-backdrop-filter:blur(15px); backdrop-filter:blur(15px); }
      #local-developer-toolbar .dev-editor { position:fixed; inset:7vh max(16px,calc((100vw - 1000px)/2)); z-index:2; background:#f5f8fc; color:#172331; padding:20px; border-radius:16px; box-shadow:0 8px 60px #0009; display:flex; flex-direction:column; gap:10px; opacity:0; transition:opacity 200ms ease-in-out; }
      #local-developer-toolbar .dev-editor.is-open { opacity:1; }
      #local-developer-toolbar .dev-editor input, #local-developer-toolbar .dev-editor textarea { box-sizing:border-box; width:100%; font:16px/1.6 "Inter",sans-serif; color:#172331; background:white; border:1px solid #aabacb; border-radius:8px; padding:10px; }
      #local-developer-toolbar .dev-editor textarea { flex:1; resize:none; }
      #local-developer-toolbar .dev-actions { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
      #local-developer-toolbar .dev-actions button, #local-developer-toolbar .dev-block-menu summary { font-size:14px; line-height:1.4; }
      #local-developer-toolbar .dev-actions button { padding:8px 12px; border:0; border-radius:8px; background:#dce8f5; color:#172331; }
      #local-developer-toolbar .dev-block-menu { position:relative; }
      #local-developer-toolbar .dev-block-menu summary { display:flex; align-items:center; gap:5px; list-style:none; cursor:pointer; padding:8px 12px; border-radius:8px; background:#dce8f5; color:#172331; }
      #local-developer-toolbar .dev-block-menu summary svg { display:block; width:14px; height:14px; flex:none; }
      #local-developer-toolbar .dev-block-menu summary::-webkit-details-marker { display:none; }
      #local-developer-toolbar .dev-block-options { position:absolute; bottom:calc(100% + 6px); left:0; z-index:3; min-width:140px; padding:5px; border:1px solid #aabacb; border-radius:8px; background:#f5f8fc; box-shadow:0 6px 20px #0004; }
      #local-developer-toolbar .dev-block-options button { display:block; width:100%; text-align:left; background:transparent; }
      #local-developer-toolbar .dev-block-options button:hover { background:#dce8f5; }
      #local-developer-toolbar[data-theme="dark"] .dev-panel, #local-developer-toolbar[data-theme="dark"] .dev-editor { background:#0a1015; color:#f3f6fa; border-color:rgba(52,65,77,0.67); }
      #local-developer-toolbar[data-theme="dark"] .dev-card { background:#19252e; color:#f3f6fa; }
      #local-developer-toolbar[data-theme="dark"] .dev-icon { color:#f3f6fa; }
      #local-developer-toolbar[data-theme="dark"] .dev-status { color:#b5c1cc; }
      #local-developer-toolbar[data-theme="dark"] .dev-about { border-color:#34414d; }
      #local-developer-toolbar[data-theme="dark"] .dev-editor input, #local-developer-toolbar[data-theme="dark"] .dev-editor textarea { color:#f3f6fa; background:#15212b; border-color:#465766; }
      #local-developer-toolbar[data-theme="dark"] .dev-actions button { background:#293c4c; color:#f3f6fa; }
      #local-developer-toolbar[data-theme="dark"] .dev-block-menu summary { background:#293c4c; color:#f3f6fa; }
      #local-developer-toolbar[data-theme="dark"] .dev-block-options { background:#15212b; border-color:#465766; }
      #local-developer-toolbar[data-theme="dark"] .dev-block-options button { background:transparent; }
      #local-developer-toolbar[data-theme="dark"] .dev-block-options button:hover { background:#293c4c; }
      @supports ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))) {
        #local-developer-toolbar .dev-panel { background:rgba(240,240,240,.67); -webkit-backdrop-filter:blur(18px); backdrop-filter:blur(18px); }
        #local-developer-toolbar[data-theme="dark"] .dev-panel { background:rgba(10,16,21,.67); }
      }
      @media (prefers-reduced-motion: reduce) { #local-developer-toolbar .dev-card, #local-developer-toolbar .dev-backdrop, #local-developer-toolbar .dev-editor { transition:none; } }
      html.dev-appearance-changing::view-transition-old(root),
      html.dev-appearance-changing::view-transition-new(root) { animation-duration:500ms; animation-timing-function:ease-in-out; }
      html.ios26-safari.dev-appearance-changing body,
      html.ios26-safari.dev-appearance-changing #page-scroll,
      html.ios26-safari.dev-appearance-changing body.page-framed-wallpaper #page-scroll::after,
      html.ios26-safari.dev-appearance-changing #local-developer-toolbar .dev-panel,
      html.ios26-safari.dev-appearance-changing #local-developer-toolbar .dev-card,
      html.ios26-safari.dev-appearance-changing #local-developer-toolbar .dev-icon {
        transition: background-color 500ms ease-in-out, color 500ms ease-in-out, border-color 500ms ease-in-out, box-shadow 500ms ease-in-out;
      }
      html.ios26-safari.dev-appearance-changing #local-developer-toolbar .dev-about {
        transition: border-color 500ms ease-in-out;
      }
      .dev-timeline-hidden { visibility:hidden !important; pointer-events:none; }
      .version-picker.dev-timeline-picker { position:relative; }
      .version-picker .dev-timeline-version { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; text-align:center; white-space:nowrap; }
      @media (prefers-reduced-motion: reduce) { .dev-timeline-version { animation:none; } }
    </style>
    <button class="dev-toggle" type="button" aria-label="Developer toolbar" title="Developer toolbar" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.2-3.2a6 6 0 0 1-8 8l-7.3 7.3a2.1 2.1 0 0 1-3-3l7.3-7.3a6 6 0 0 1 8-8z"/></svg></button>
    <div class="dev-panel" hidden>
      <div class="dev-panel-content">
      <div class="dev-panel-header"><strong>Tools (beta)</strong><button class="dev-panel-close" type="button" data-action="close-panel" aria-label="Close developer toolbar">&times;</button></div>
      <button class="dev-card" data-action="draft"><span class="dev-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg></span><span class="dev-label">Make a draft</span></button>
      <button class="dev-card" data-action="timeline" aria-pressed="false" hidden><span class="dev-icon" aria-hidden="true">▦</span><span class="dev-label">Timeline mode</span></button>
      <button class="dev-card" data-action="copy"><span class="dev-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg></span><span class="dev-label">Copy link</span></button>
      <div class="dev-appearance" role="group" aria-label="Appearance">
        <button class="dev-card" data-action="appearance" data-appearance="light" aria-pressed="false"><span class="dev-label">Light</span></button>
        <button class="dev-card" data-action="appearance" data-appearance="dark" aria-pressed="false"><span class="dev-label">Dark</span></button>
        <button class="dev-card" data-action="appearance" data-appearance="system" aria-pressed="false"><span class="dev-label">System</span></button>
      </div>
      <p class="dev-status" role="status" aria-live="polite"></p>
      <section class="dev-about" aria-labelledby="dev-about-title">
        <strong id="dev-about-title">About</strong>
        <p>derekyt.dev · Version 2.0 beta (20A9b)</p>
        <p class="dev-about-timeline" hidden>Apple beta timelines · Version 2.1.1 (21F364)</p>
      </section>
      </div>
    </div>
    <div class="dev-backdrop" aria-hidden="true" hidden></div>
    <section class="dev-editor" role="dialog" aria-modal="true" aria-label="Draft a blog post" hidden>
      <strong>Draft a post</strong><input class="dev-title" placeholder="Post title" aria-label="Post title" spellcheck="true">
      <textarea class="dev-writing" placeholder="What do you want to write?" aria-label="Post text" spellcheck="true"></textarea>
      <div class="dev-actions"><details class="dev-block-menu"><summary>Blocks <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 5.5 8 10.5l5-5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></summary><div class="dev-block-options"><button data-format="bold">Bold</button><button data-format="italic">Italic</button><button data-format="link">Link</button><button data-action="image">Image</button><button data-action="video">Video</button></div></details><button data-action="download">Download</button><button data-action="close">Close</button></div>
      <small>Drafts download as .md files; put them in your blog folder when ready.</small>
    </section>`;
    root.querySelector('[data-action="draft"]').hidden = !draftAvailable;
    root.querySelector('.dev-about-timeline').hidden = !/^\/projects\/apple-beta-timelines(?:\/|$)/.test(location.pathname);
    document.body.append(root);
    const panel = root.querySelector('.dev-panel');
    const panelContent = root.querySelector('.dev-panel-content');
    const toggle = root.querySelector('.dev-toggle');
    const status = root.querySelector('.dev-status');
    const editor = root.querySelector('.dev-editor');
    const backdrop = root.querySelector('.dev-backdrop');
    const writing = root.querySelector('.dev-writing');
    const blockMenu = root.querySelector('.dev-block-menu');
    document.addEventListener('click', event => {
        if (blockMenu.open && !blockMenu.contains(event.target)) blockMenu.open = false;
    });
    blockMenu.addEventListener('keydown', event => {
        if (event.key === 'Escape' && blockMenu.open) {
            event.preventDefault();
            blockMenu.open = false;
            blockMenu.querySelector('summary').focus();
        }
    });
    const timelineButton = root.querySelector('[data-action="timeline"]');
    let timelineMode = false;
    let timelineBusy = false;
    let timelineElements = [];
    let timelineVersion = null;

    function timelineParts() {
        if (!/^\/projects\/apple-beta-timelines(?:\/|$)/.test(location.pathname)) return null;
        const frame = document.getElementById('page-scroll');
        const main = frame?.querySelector('main');
        const grid = main?.querySelector('#release-grid');
        const select = main?.querySelector('#software-version');
        const picker = select?.closest('.version-picker');
        if (!frame || !main || !grid || !select || !picker) return null;
        return { frame, main, grid, select, picker, row: picker.closest('.version-picker-row') || picker };
    }

    function refreshTimelineButton() {
        const available = Boolean(timelineParts());
        timelineButton.hidden = !available;
        timelineButton.disabled = timelineBusy;
        timelineButton.setAttribute('aria-pressed', String(timelineMode));
    }

    async function fadeElements(elements, entering) {
        const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200;
        if (entering) elements.forEach(element => element.classList.remove('dev-timeline-hidden'));
        if (duration) {
            await Promise.all(elements.map(element => {
                const opacity = getComputedStyle(element).opacity;
                return element.animate([{ opacity: entering ? 0 : opacity }, { opacity: entering ? opacity : 0 }], { duration, easing: 'ease-in-out' }).finished.catch(() => {});
            }));
        }
        if (!entering) elements.forEach(element => element.classList.add('dev-timeline-hidden'));
    }

    async function toggleTimelineMode() {
        const parts = timelineParts();
        if (!parts || timelineBusy) return;
        timelineBusy = true;
        refreshTimelineButton();
        if (!timelineMode) {
            const { frame, main, grid, select, picker, row } = parts;
            timelineElements = [
                ...Array.from(frame.children).filter(element => element !== main && !['SCRIPT', 'STYLE', 'LINK'].includes(element.tagName) && !element.hidden),
                ...Array.from(main.children).filter(element => element !== grid && element !== row && !['SCRIPT', 'STYLE', 'LINK'].includes(element.tagName) && !element.hidden),
                ...Array.from(picker.children),
                ...Array.from(row.children).filter(element => element !== picker),
            ];
            timelineElements = [...new Set(timelineElements)];
            const selectStyle = getComputedStyle(select);
            timelineVersion = document.createElement('span');
            timelineVersion.className = 'dev-timeline-version dev-timeline-hidden';
            timelineVersion.textContent = select.selectedOptions[0]?.textContent.trim() || select.value;
            timelineVersion.style.font = selectStyle.font;
            timelineVersion.style.color = selectStyle.color;
            timelineVersion.style.padding = '5px 8px 6px';
            picker.classList.add('dev-timeline-picker');
            picker.append(timelineVersion);
            await fadeElements(timelineElements, false);
            await fadeElements([timelineVersion], true);
            timelineMode = true;
        } else {
            await fadeElements([timelineVersion], false);
            timelineVersion.remove();
            timelineVersion = null;
            await fadeElements(timelineElements, true);
            parts.picker.classList.remove('dev-timeline-picker');
            timelineElements = [];
            timelineMode = false;
        }
        timelineBusy = false;
        refreshTimelineButton();
    }

    let panelOpen = false;
    let panelState = false;
    let panelTransition = null;
    async function animatePanel(open) {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        panel.hidden = false;
        panelContent.inert = true;
        panel.style.pointerEvents = 'none';

        if (!reducedMotion) {
            if (!open) {
                await panelContent.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-in-out', fill: 'forwards' }).finished;
            }

            panelContent.style.opacity = '0';
            panelContent.getAnimations().forEach(animation => animation.cancel());
            const bounds = panel.getBoundingClientRect();
            const style = getComputedStyle(panel);
            const expanded = { width: `${bounds.width}px`, height: `${bounds.height}px`, padding: style.padding, borderWidth: style.borderWidth };
            const collapsed = { width: '0px', height: '0px', padding: '0px', borderWidth: '0px' };
            panel.style.boxSizing = 'border-box';
            panel.style.width = expanded.width;
            panel.style.height = expanded.height;
            panel.style.overflow = 'hidden';
            const animation = panel.animate(open ? [collapsed, expanded] : [expanded, collapsed], {
                duration: 400,
                easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
                fill: 'forwards'
            });
            await animation.finished;
            if (!open) panel.hidden = true;
            animation.cancel();
            panel.style.removeProperty('box-sizing');
            panel.style.removeProperty('width');
            panel.style.removeProperty('height');
            panel.style.removeProperty('overflow');

            if (open) {
                const fade = panelContent.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: 'ease-in-out', fill: 'forwards' });
                await fade.finished;
                panelContent.style.removeProperty('opacity');
                fade.cancel();
            } else {
                panelContent.style.removeProperty('opacity');
            }
        } else {
            panel.hidden = !open;
        }

        panelContent.inert = false;
        panel.style.pointerEvents = '';
        panelState = open;
    }

    async function setPanelOpen(open) {
        panelOpen = open;
        toggle.setAttribute('aria-expanded', String(open));
        if (!panelTransition) {
            panelTransition = (async () => {
                while (panelState !== panelOpen) await animatePanel(panelOpen);
            })().finally(() => { panelTransition = null; });
        }
        await panelTransition;
    }

    toggle.addEventListener('click', () => { refreshTimelineButton(); setPanelOpen(!panelOpen); });
    let draftChange = 0;
    async function setDraftOpen(open) {
        const change = ++draftChange;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (open) {
            backdrop.hidden = false;
            editor.hidden = false;
            editor.style.pointerEvents = '';
            if (!reducedMotion) {
                await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
                if (change !== draftChange) return;
            }
            backdrop.classList.add('is-open');
            editor.classList.add('is-open');
            root.querySelector('.dev-title').focus();
        } else {
            editor.style.pointerEvents = 'none';
            backdrop.classList.remove('is-open');
            editor.classList.remove('is-open');
            if (!reducedMotion) await new Promise(resolve => setTimeout(resolve, 200));
            if (change !== draftChange) return;
            backdrop.hidden = true;
            editor.hidden = true;
            editor.style.pointerEvents = '';
            toggle.focus();
        }
    }
    const savedRules = new Map();
    function setAppearance(mode) {
        document.documentElement.style.colorScheme = mode === 'system' ? '' : mode;
        root.dataset.theme = mode === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : mode;
        function visit(rules) {
            for (const rule of rules) {
                if (rule.media && (savedRules.has(rule) || /prefers-color-scheme/i.test(rule.media.mediaText))) {
                    if (!savedRules.has(rule)) savedRules.set(rule, rule.media.mediaText);
                    const original = savedRules.get(rule);
                    rule.media.mediaText = mode === 'system' ? original : original.replace(/\(\s*prefers-color-scheme\s*:\s*(light|dark)\s*\)/gi, (_, theme) => theme.toLowerCase() === mode ? '(min-width: 0px)' : '(max-width: 0px)');
                }
                if (rule.cssRules) visit(rule.cssRules);
            }
        }
        for (const sheet of document.styleSheets) { try { visit(sheet.cssRules); } catch {} }
        localStorage.setItem('local-developer-appearance', mode);
        root.querySelectorAll('[data-appearance]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.appearance === mode)));
        window.dispatchEvent(new Event('site-appearance-change'));
        window.dispatchEvent(new Event('resize'));
    }
    const modes = ['system', 'light', 'dark'];
    let appearance = localStorage.getItem('local-developer-appearance') || 'system';
    if (!modes.includes(appearance)) appearance = 'system';
    if (appearance !== 'system') setAppearance(appearance);
    else root.dataset.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    root.querySelectorAll('[data-appearance]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.appearance === appearance)));
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', event => {
        if (appearance === 'system') root.dataset.theme = event.matches ? 'dark' : 'light';
    });
    let pendingAppearance = null;
    let appearanceTransitionRunning = false;
    async function changeAppearance(mode) {
        pendingAppearance = mode;
        if (appearanceTransitionRunning) return;
        appearanceTransitionRunning = true;
        try {
            while (pendingAppearance !== null) {
                const next = pendingAppearance;
                pendingAppearance = null;
                if (next === appearance) continue;
                const apply = () => { appearance = next; setAppearance(next); };
                if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                    apply();
                } else if (document.documentElement.classList.contains('ios26-safari') && window.matchMedia('(max-width: 600px)').matches) {
                    // A root view-transition snapshot flattens the translucent panel
                    // together with the page behind it, producing doubled text.
                    document.documentElement.classList.add('dev-appearance-changing');
                    try {
                        apply();
                        await new Promise(resolve => window.setTimeout(resolve, 500));
                    } finally {
                        document.documentElement.classList.remove('dev-appearance-changing');
                    }
                } else if (typeof document.startViewTransition === 'function') {
                    document.documentElement.classList.add('dev-appearance-changing');
                    try {
                        await document.startViewTransition(apply).finished;
                    } catch {
                        if (appearance !== next) apply();
                    } finally {
                        document.documentElement.classList.remove('dev-appearance-changing');
                    }
                } else {
                    const page = document.documentElement;
                    const fadeOut = page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-in-out', fill: 'forwards' });
                    await fadeOut.finished;
                    apply();
                    const fadeIn = page.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-in-out', fill: 'forwards' });
                    fadeOut.cancel();
                    try { await fadeIn.finished; } finally { fadeIn.cancel(); }
                }
            }
        } finally {
            appearanceTransitionRunning = false;
        }
    }
    root.addEventListener('click', async event => {
        const button = event.target.closest('button');
        if (!button) return;
        const action = button.dataset.action;
        if (action === 'close-panel') { await setPanelOpen(false); toggle.focus(); }
        if (action === 'timeline') { await setPanelOpen(false); await toggleTimelineMode(); }
        if (action === 'draft' && draftAvailable) { await setPanelOpen(false); await setDraftOpen(true); }
        if (action === 'close') { await setDraftOpen(false); }
        if (action === 'copy') { try { await navigator.clipboard.writeText(location.href); status.textContent = 'Link copied'; } catch { status.textContent = 'Error: Could not copy the link.'; } }
        if (action === 'appearance') { await changeAppearance(button.dataset.appearance); }
        if (action === 'image' || action === 'video') {
            const start = writing.selectionStart, end = writing.selectionEnd;
            blockMenu.open = false;
            const source = window.prompt(`Enter the ${action} URL or site path (for example, /assets/blog/file.${action === 'image' ? 'png' : 'mp4'}):`);
            if (source === null || !source.trim()) return;
            const path = source.trim();
            let insertion;
            if (action === 'image') {
                const description = window.prompt('Describe the image for readers who cannot see it:', writing.value.slice(start, end));
                if (description === null) return;
                insertion = `![${description.replace(/[\\\[\]]/g, '\\$&')}](<${path.replace(/[<>\n\r]/g, encodeURIComponent)}>)`;
            } else {
                const safePath = path.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                insertion = `\n\n<video controls preload="metadata" src="${safePath}">Your browser does not support video.</video>\n\n`;
            }
            writing.setRangeText(insertion, start, end, 'end');
            writing.focus();
        }
        if (action === 'download') {
            const title = root.querySelector('.dev-title').value.trim() || 'Untitled';
            const markdown = `---\nlayout: blog-draft\ntitle: ${JSON.stringify(title)}\n---\n\n${writing.value}\n`;
            const url = URL.createObjectURL(new Blob([markdown], {type:'text/markdown'}));
            const a = document.createElement('a'); a.href = url; a.download = 'blog-draft.md'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
        }
        if (button.dataset.format) {
            const start = writing.selectionStart, end = writing.selectionEnd, selected = writing.value.slice(start, end);
            blockMenu.open = false;
            const token = button.dataset.format === 'bold' ? '**' : '*';
            const insertion = button.dataset.format === 'link' ? `[${selected || 'link text'}](https://)` : `${token}${selected || 'text'}${token}`;
            writing.setRangeText(insertion, start, end, 'end'); writing.focus();
        }
    });
})();
