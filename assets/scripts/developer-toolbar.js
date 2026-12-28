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
    const root = document.createElement('div');
    root.id = 'local-developer-toolbar';
    root.innerHTML = `<style>
      #local-developer-toolbar { position:fixed; bottom:16px; right:16px; z-index:2147483646; font:14px/1.4 system-ui,sans-serif; color:#172331; }
      @media (max-width:600px) {
        html.ios26-safari body.page-framed #local-developer-toolbar { right:calc(27px + env(safe-area-inset-right, 0px)); bottom:calc(22px + env(safe-area-inset-bottom, 0px)); }
      }
      #local-developer-toolbar button, #local-developer-toolbar a { font:inherit; cursor:pointer; }
      #local-developer-toolbar .dev-toggle { border:0; border-radius:999px; width:44px; height:44px; display:grid; place-items:center; padding:0; background:#263a50; color:white; box-shadow:0 4px 16px #0005; }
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
      #local-developer-toolbar .dev-icon { display:grid; place-items:center; flex:0 0 20px; width:20px; height:20px; color:#405264; font-size:18px; line-height:1; transform:translateY(-1px); }
      #local-developer-toolbar .dev-label { font-size:14px; }
      #local-developer-toolbar .dev-status { margin:8.5px 0 2px; color:#40556a; font-size:12px; text-align: left; }
      #local-developer-toolbar .dev-about { margin-top:14px; padding-top:12px; border-top:1px solid #cbd4dd; text-align:left; }
      #local-developer-toolbar .dev-about strong { display:block; margin-bottom:8px; }
      #local-developer-toolbar .dev-about p { margin:4px 0; font-size:12px; line-height:1.4; }
      #local-developer-toolbar .dev-backdrop { position:fixed; inset:0; z-index:1; background:rgba(0,0,0,0); -webkit-backdrop-filter:blur(0px); backdrop-filter:blur(0px); transition:background-color 200ms ease-in-out, -webkit-backdrop-filter 200ms ease-in-out, backdrop-filter 200ms ease-in-out; }
      #local-developer-toolbar .dev-backdrop.is-open { background:rgba(0,0,0,.2); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px); }
      #local-developer-toolbar .dev-editor { position:fixed; inset:5vh max(16px,calc((100vw - 760px)/2)); z-index:2; background:#f5f8fc; color:#172331; padding:20px; border-radius:16px; box-shadow:0 8px 60px #0009; display:flex; flex-direction:column; gap:10px; opacity:0; transition:opacity 200ms ease-in-out; }
      #local-developer-toolbar .dev-editor.is-open { opacity:1; }
      #local-developer-toolbar .dev-editor input, #local-developer-toolbar .dev-editor textarea { box-sizing:border-box; width:100%; font:16px/1.6 system-ui,sans-serif; color:#172331; background:white; border:1px solid #aabacb; border-radius:8px; padding:10px; }
      #local-developer-toolbar .dev-editor textarea { flex:1; resize:none; }
      #local-developer-toolbar .dev-actions { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
      #local-developer-toolbar .dev-actions button { padding:8px 12px; border:0; border-radius:8px; background:#dce8f5; color:#172331; }
      #local-developer-toolbar[data-theme="dark"] .dev-panel, #local-developer-toolbar[data-theme="dark"] .dev-editor { background:#0a1015; color:#f3f6fa; border-color:#34414d; }
      #local-developer-toolbar[data-theme="dark"] .dev-card { background:#19252e; color:#f3f6fa; }
      #local-developer-toolbar[data-theme="dark"] .dev-icon { color:#f3f6fa; }
      #local-developer-toolbar[data-theme="dark"] .dev-status { color:#b5c1cc; }
      #local-developer-toolbar[data-theme="dark"] .dev-about { border-color:#34414d; }
      #local-developer-toolbar[data-theme="dark"] .dev-editor input, #local-developer-toolbar[data-theme="dark"] .dev-editor textarea { color:#f3f6fa; background:#15212b; border-color:#465766; }
      #local-developer-toolbar[data-theme="dark"] .dev-actions button { background:#293c4c; color:#f3f6fa; }
      @media (prefers-reduced-motion: reduce) { #local-developer-toolbar .dev-card, #local-developer-toolbar .dev-backdrop, #local-developer-toolbar .dev-editor { transition:none; } }
      .dev-timeline-hidden { visibility:hidden !important; pointer-events:none; }
      .version-picker.dev-timeline-picker { position:relative; }
      .version-picker .dev-timeline-version { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; text-align:center; white-space:nowrap; }
      @media (prefers-reduced-motion: reduce) { .dev-timeline-version { animation:none; } }
    </style>
    <button class="dev-toggle" type="button" aria-label="Developer toolbar" title="Developer toolbar" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.2-3.2a6 6 0 0 1-8 8l-7.3 7.3a2.1 2.1 0 0 1-3-3l7.3-7.3a6 6 0 0 1 8-8z"/></svg></button>
    <div class="dev-panel" hidden>
      <div class="dev-panel-header"><strong>Tools</strong><button class="dev-panel-close" type="button" data-action="close-panel" aria-label="Close developer toolbar">&times;</button></div>
      <button class="dev-card" data-action="draft"><span class="dev-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg></span><span class="dev-label">Make a draft</span></button>
      <button class="dev-card" data-action="timeline" aria-pressed="false" hidden><span class="dev-icon" aria-hidden="true">▦</span><span class="dev-label">Timeline mode</span></button>
      <button class="dev-card" data-action="copy"><span class="dev-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg></span><span class="dev-label">Copy link</span></button>
      <button class="dev-card" data-action="appearance"><span class="dev-icon" aria-hidden="true">◐</span><span class="dev-label">Appearance</span></button>
      <p class="dev-status" role="status" aria-live="polite"></p>
      <section class="dev-about" aria-labelledby="dev-about-title">
        <strong id="dev-about-title">About</strong>
        <p>derekyt.dev · Version 1.1</p>
        <p class="dev-about-timeline" hidden>Apple beta timelines · Version 2.1.1 (21F364)</p>
      </section>
    </div>
    <div class="dev-backdrop" aria-hidden="true" hidden></div>
    <section class="dev-editor" role="dialog" aria-modal="true" aria-label="Draft a blog post" hidden>
      <strong>Draft a post</strong><input class="dev-title" placeholder="Post title" aria-label="Post title" spellcheck="true">
      <textarea class="dev-writing" placeholder="Write your post" aria-label="Post text" spellcheck="true"></textarea>
      <div class="dev-actions"><button data-format="bold">Bold</button><button data-format="italic">Italic</button><button data-format="link">Link</button><button data-action="image">Image</button><button data-action="video">Video</button><button data-action="download">Download draft</button><button data-action="close">Close</button></div>
      <small>Drafts download as Markdown files; put them in your blog folder when ready.</small>
    </section>`;
    root.querySelector('[data-action="draft"]').hidden = !draftAvailable;
    root.querySelector('.dev-about-timeline').hidden = !/^\/projects\/apple-beta-timelines(?:\/|$)/.test(location.pathname);
    document.body.append(root);
    const panel = root.querySelector('.dev-panel');
    const toggle = root.querySelector('.dev-toggle');
    const status = root.querySelector('.dev-status');
    const editor = root.querySelector('.dev-editor');
    const backdrop = root.querySelector('.dev-backdrop');
    const writing = root.querySelector('.dev-writing');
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
    let panelAnimation = null;
    let panelChange = 0;
    async function setPanelOpen(open) {
        const change = ++panelChange;
        const from = panel.hidden ? 0 : Number(getComputedStyle(panel).opacity);
        panelOpen = open;
        toggle.setAttribute('aria-expanded', String(open));
        if (panelAnimation) panelAnimation.cancel();
        panel.hidden = false;
        panel.style.pointerEvents = open ? '' : 'none';
        const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200;
        if (duration) {
            panelAnimation = panel.animate([{ opacity: from }, { opacity: open ? 1 : 0 }], { duration, easing: 'ease-in-out', fill: 'both' });
            try { await panelAnimation.finished; } catch { return; }
        }
        if (change !== panelChange) return;
        panel.hidden = !open;
        if (panelAnimation) { panelAnimation.cancel(); panelAnimation = null; }
        panel.style.pointerEvents = '';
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
        status.textContent = `Appearance set to ${mode}`;
        window.dispatchEvent(new Event('site-appearance-change'));
        window.dispatchEvent(new Event('resize'));
    }
    const modes = ['system', 'light', 'dark'];
    let appearance = localStorage.getItem('local-developer-appearance') || 'system';
    if (!modes.includes(appearance)) appearance = 'system';
    if (appearance !== 'system') setAppearance(appearance);
    else root.dataset.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', event => {
        if (appearance === 'system') root.dataset.theme = event.matches ? 'dark' : 'light';
    });
    root.addEventListener('click', async event => {
        const button = event.target.closest('button');
        if (!button) return;
        const action = button.dataset.action;
        if (action === 'close-panel') { await setPanelOpen(false); toggle.focus(); }
        if (action === 'timeline') { await setPanelOpen(false); await toggleTimelineMode(); }
        if (action === 'draft' && draftAvailable) { await setPanelOpen(false); await setDraftOpen(true); }
        if (action === 'close') { await setDraftOpen(false); }
        if (action === 'copy') { try { await navigator.clipboard.writeText(location.href); status.textContent = 'Link copied'; } catch { status.textContent = 'Error: Could not copy the link.'; } }
        if (action === 'appearance') { appearance = modes[(modes.indexOf(appearance) + 1) % modes.length]; setAppearance(appearance); }
        if (action === 'image' || action === 'video') {
            const start = writing.selectionStart, end = writing.selectionEnd;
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
            const token = button.dataset.format === 'bold' ? '**' : '*';
            const insertion = button.dataset.format === 'link' ? `[${selected || 'link text'}](https://)` : `${token}${selected || 'text'}${token}`;
            writing.setRangeText(insertion, start, end, 'end'); writing.focus();
        }
    });
})();
