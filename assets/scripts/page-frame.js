(() => {
    const body = document.body;
    const frame = document.getElementById('page-scroll');
    if (!body?.classList.contains('page-framed') || !frame) return;
    if (body.classList.contains('page-framed-wallpaper')) return;

    const mobileViewport = window.matchMedia('(max-width: 600px)');
    const originalBackgroundImage = body.style.getPropertyValue('background-image');
    const originalBackgroundPriority = body.style.getPropertyPriority('background-image');
    let bodyBackgroundIsSuppressed = false;

    function restoreBodyBackground() {
        if (!bodyBackgroundIsSuppressed) return;
        if (originalBackgroundImage) {
            body.style.setProperty('background-image', originalBackgroundImage, originalBackgroundPriority);
        } else {
            body.style.removeProperty('background-image');
        }
        bodyBackgroundIsSuppressed = false;
    }

    function syncFrame() {
        restoreBodyBackground();

        const isMobile = mobileViewport.matches;
        const hasIOS26SafariLayout = document.documentElement.classList.contains('ios26-safari');
        if (isMobile && !hasIOS26SafariLayout) return;

        const bodyStyle = window.getComputedStyle(body);
        const beforeStyle = window.getComputedStyle(body, '::before');
        const backgroundImage = bodyStyle.backgroundImage !== 'none'
            ? bodyStyle.backgroundImage
            : beforeStyle.backgroundImage;

        frame.style.setProperty('--page-frame-background-image', backgroundImage || 'none');
        frame.style.setProperty('--page-frame-background-color', bodyStyle.backgroundColor);
        frame.style.setProperty('--page-frame-background-position', bodyStyle.backgroundPosition);
        frame.style.setProperty('--page-frame-background-size', bodyStyle.backgroundSize);
        frame.style.setProperty('--page-frame-background-repeat', bodyStyle.backgroundRepeat);

        const beforeColor = beforeStyle.backgroundColor;
        if (beforeColor && beforeColor !== 'rgba(0, 0, 0, 0)' && beforeColor !== 'transparent') {
            frame.style.setProperty('--page-frame-tint', beforeColor);
        } else {
            frame.style.removeProperty('--page-frame-tint');
        }

        if (isMobile) {
            body.style.setProperty('background-image', 'none');
            bodyBackgroundIsSuppressed = true;
        }
    }

    syncFrame();
    let iosLayout = document.documentElement.classList.contains('ios26-safari');
    new MutationObserver(() => {
        const nextLayout = document.documentElement.classList.contains('ios26-safari');
        if (nextLayout === iosLayout) return;
        iosLayout = nextLayout;
        syncFrame();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', syncFrame);
    mobileViewport.addEventListener?.('change', syncFrame);
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', syncFrame);
})();

(() => {
    const body = document.body;
    const frame = document.getElementById('page-scroll');
    if (!body?.classList.contains('page-framed-wallpaper') || !frame) return;

    const mobileViewport = window.matchMedia('(max-width: 600px)');
    const bodyBackgroundProperties = ['background-image', 'background-position', 'background-size', 'background-repeat', 'background-attachment'];
    const originalBodyBackgroundValues = new Map(bodyBackgroundProperties.map((property) => [
        property,
        {
            value: body.style.getPropertyValue(property),
            priority: body.style.getPropertyPriority(property),
        },
    ]));
    const frameWallpaperProperties = ['--page-frame-background-image', '--page-frame-source-image', '--page-frame-tint-opacity'];
    const originalFrameWallpaperValues = new Map(frameWallpaperProperties.map((property) => [
        property,
        {
            value: frame.style.getPropertyValue(property),
            priority: frame.style.getPropertyPriority(property),
        },
    ]));
    let bodyBackgroundIsAdjusted = false;
    let frameWallpaperIsSet = false;

    function restoreAdjustedBackgrounds() {
        if (bodyBackgroundIsAdjusted) {
            for (const [property, original] of originalBodyBackgroundValues) {
                if (original.value) {
                    body.style.setProperty(property, original.value, original.priority);
                } else {
                    body.style.removeProperty(property);
                }
            }
            bodyBackgroundIsAdjusted = false;
        }
        if (frameWallpaperIsSet) {
            for (const [property, original] of originalFrameWallpaperValues) {
                if (original.value) {
                    frame.style.setProperty(property, original.value, original.priority);
                } else {
                    frame.style.removeProperty(property);
                }
            }
            frameWallpaperIsSet = false;
        }
    }

    function syncWallpaperFrame() {
        restoreAdjustedBackgrounds();

        const bodyStyle = window.getComputedStyle(body);
        const beforeStyle = window.getComputedStyle(body, '::before');
        const isMobile = mobileViewport.matches;
        const bodyWallpaper = bodyStyle.backgroundImage !== 'none'
            ? bodyStyle.backgroundImage
            : beforeStyle.backgroundImage;
        const frameWallpaper = frame.style.getPropertyValue('--page-frame-source-image').trim() || 'none';
        const configuredWallpaper = bodyStyle.getPropertyValue(
            isMobile ? '--page-frame-background-mobile' : '--page-frame-background'
        ).trim()
            || bodyStyle.getPropertyValue('--page-frame-background').trim()
            || bodyStyle.getPropertyValue('--page-frame-background-image').trim();
        const transitionImage = window.getComputedStyle(body, '::after').backgroundImage;
        const wallpaper = isMobile
            ? (bodyWallpaper !== 'none' ? bodyWallpaper : configuredWallpaper !== 'none' && configuredWallpaper ? configuredWallpaper : frameWallpaper !== 'none' ? frameWallpaper : transitionImage)
            : (bodyWallpaper !== 'none' ? bodyWallpaper : configuredWallpaper && configuredWallpaper !== 'none' ? configuredWallpaper : frameWallpaper !== 'none' ? frameWallpaper : transitionImage);
        const wallpaperStyle = bodyStyle.backgroundImage !== 'none'
            ? bodyStyle
            : beforeStyle.backgroundImage !== 'none'
                ? beforeStyle
                : bodyStyle;

        if (isMobile && !document.documentElement.classList.contains('ios26-safari')) {
            const fullPageWallpaper = configuredWallpaper !== 'none' && configuredWallpaper
                ? configuredWallpaper
                : bodyStyle.getPropertyValue('--page-frame-background').trim()
                    || bodyStyle.getPropertyValue('--page-frame-background-image').trim()
                    || frame.style.getPropertyValue('--page-frame-source-image').trim()
                    || frame.style.getPropertyValue('--page-frame-background-image').trim();
            if (bodyStyle.backgroundImage === 'none'
                && beforeStyle.backgroundImage === 'none'
                && fullPageWallpaper
                && fullPageWallpaper !== 'none') {
                const tint = bodyStyle.getPropertyValue('--page-frame-tint').trim() || 'rgba(0, 0, 0, 0.25)';
                body.style.setProperty('background-image', `linear-gradient(${tint}, ${tint}), ${fullPageWallpaper}`);
                body.style.setProperty('background-position', bodyStyle.getPropertyValue('--page-frame-background-position').trim() || 'center');
                body.style.setProperty('background-size', bodyStyle.getPropertyValue('--page-frame-background-size').trim() || 'cover');
                body.style.setProperty('background-repeat', bodyStyle.getPropertyValue('--page-frame-background-repeat').trim() || 'no-repeat');
                body.style.setProperty('background-attachment', 'fixed');
                bodyBackgroundIsAdjusted = true;
            }
            return;
        }

        frame.style.setProperty('--page-frame-source-image', wallpaper || 'none');
        frame.style.setProperty('--page-frame-background-image', wallpaper || 'none');
        frameWallpaperIsSet = true;
        frame.style.setProperty('--page-frame-background-color', bodyStyle.backgroundColor);
        frame.style.setProperty('--page-frame-background-position', wallpaperStyle.backgroundPosition);
        frame.style.setProperty('--page-frame-background-size', wallpaperStyle.backgroundSize);
        frame.style.setProperty('--page-frame-background-repeat', wallpaperStyle.backgroundRepeat);

        const tint = window.getComputedStyle(frame).getPropertyValue('--page-frame-tint').trim();
        if (tint) {
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            if (context) {
                context.fillStyle = tint;
                const normalizedTint = context.fillStyle;
                const alpha = normalizedTint.match(/rgba?\([^)]*,\s*([\d.]+)\s*\)$/i);
                frame.style.setProperty('--page-frame-tint-opacity', alpha ? alpha[1] : '1');
            }
        }

        if (!isMobile) return;

        if (wallpaper !== 'none') {
            frame.style.setProperty('--page-frame-background-image', wallpaper);
            frameWallpaperIsSet = true;
        }
        if (wallpaper && wallpaper !== 'none') {
            body.style.setProperty('background-image', 'none');
            bodyBackgroundIsAdjusted = true;
        }
    }

    syncWallpaperFrame();
    let iosLayout = document.documentElement.classList.contains('ios26-safari');
    new MutationObserver(() => {
        const nextLayout = document.documentElement.classList.contains('ios26-safari');
        if (nextLayout === iosLayout) return;
        iosLayout = nextLayout;
        syncWallpaperFrame();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', syncWallpaperFrame);
    mobileViewport.addEventListener?.('change', syncWallpaperFrame);
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', syncWallpaperFrame);
})();
