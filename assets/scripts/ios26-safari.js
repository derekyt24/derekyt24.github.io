(() => {
    const userAgent = navigator.userAgent || '';
    const isIOSDevice = /\b(?:iPhone|iPad|iPod)\b/.test(userAgent)
        || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const safariVersion = userAgent.match(/\bVersion\/(\d+)(?:\.\d+)?\b/);
    const isSafariBrowser = /\bSafari\//.test(userAgent)
        && !/\b(?:CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|GSA)\b|Twitter for iPhone/i.test(userAgent);

    if (isIOSDevice && isSafariBrowser && safariVersion && Number(safariVersion[1]) >= 26) {
        document.documentElement.classList.add('ios26-safari');
    }
})();
