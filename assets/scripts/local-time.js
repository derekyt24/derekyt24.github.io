(() => {
    document.querySelectorAll('[data-utc]').forEach(el => {
    const date = new Date(el.dataset.utc);
    el.textContent = "" + date.toLocaleString(undefined, {
        year: 'numeric', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit',
        timeZoneName: 'short'
    }) + (el.dataset.draft === 'true' ? ' (Draft)' : '');
    });
})();
