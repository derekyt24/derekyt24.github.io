/* Keep the desktop wallpaper on an element instead of the canvas, so it can
   participate in the page opacity animation. */
const transitionBody = document.body;
const originalTransitionBackgroundImage = transitionBody.style.getPropertyValue('background-image');
const originalTransitionBackgroundPriority = transitionBody.style.getPropertyPriority('background-image');
const transitionStyle = window.getComputedStyle(transitionBody);
const movedDesktopWallpaper = window.matchMedia('(min-width: 601px)').matches
    && transitionStyle.backgroundImage !== 'none';

if (movedDesktopWallpaper) {
    for (const property of ['background-image', 'background-position', 'background-size', 'background-repeat', 'background-attachment']) {
        transitionBody.style.setProperty(`--page-transition-${property}`, transitionStyle.getPropertyValue(property));
    }
    transitionBody.style.setProperty('background-image', 'none');
}

function syncDesktopWallpaper() {
    if (!movedDesktopWallpaper) return;
    if (originalTransitionBackgroundImage) {
        transitionBody.style.setProperty('background-image', originalTransitionBackgroundImage, originalTransitionBackgroundPriority);
    } else {
        transitionBody.style.removeProperty('background-image');
    }
    const style = window.getComputedStyle(transitionBody);
    for (const property of ['background-image', 'background-position', 'background-size', 'background-repeat', 'background-attachment']) {
        transitionBody.style.setProperty(`--page-transition-${property}`, style.getPropertyValue(property));
    }
    transitionBody.style.setProperty('background-image', 'none');
}

window.addEventListener('site-appearance-change', syncDesktopWallpaper);
window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    syncDesktopWallpaper();
    window.dispatchEvent(new Event('resize'));
});

/* Let the browser paint the hidden state before revealing the page. */
function revealPage() {
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            document.body.classList.add("page-ready");
        });
    });
}

revealPage();

const pageLeaveDuration = 200;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const link = event.target.closest("a[href]");
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;

    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin) return;
    if (destination.pathname === window.location.pathname && destination.search === window.location.search) return;
    if (reduceMotion.matches) return;

    event.preventDefault();
    const bodyStyle = window.getComputedStyle(document.body);
    document.body.style.setProperty("--page-transition-background-color", bodyStyle.backgroundColor);
    if (!movedDesktopWallpaper) {
        const frameImage = document.getElementById('page-scroll')?.style.getPropertyValue('--page-frame-source-image').trim();
        const image = bodyStyle.backgroundImage !== 'none' ? bodyStyle.backgroundImage : frameImage || 'none';
        document.body.style.setProperty("--page-transition-background-image", image);
        document.body.style.setProperty("--page-transition-background-position", bodyStyle.backgroundPosition);
        document.body.style.setProperty("--page-transition-background-size", bodyStyle.backgroundSize);
        document.body.style.setProperty("--page-transition-background-repeat", bodyStyle.backgroundRepeat);
        document.body.style.setProperty("--page-transition-background-attachment", bodyStyle.backgroundAttachment);
    }
    document.body.classList.add("page-leaving");
    window.setTimeout(() => window.location.assign(destination.href), pageLeaveDuration);
});

window.addEventListener("pageshow", event => {
    if (!event.persisted) return;

    document.body.classList.remove("page-leaving");
    document.body.classList.remove("page-ready");
    revealPage();
});
