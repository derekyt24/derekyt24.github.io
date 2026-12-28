(() => {
    const versionSelect = document.getElementById("software-version");
    const releaseGrid = document.getElementById("release-grid");
    const pickerLabel = versionSelect?.closest(".version-picker");

    if (!versionSelect || !releaseGrid || !pickerLabel || pickerLabel.hidden || pickerLabel.dataset.linkCopy === "disabled" || !versionSelect.options.length) return;

    function currentVersionFromHash() {
        try {
            return decodeURIComponent(window.location.hash.slice(1));
        } catch {
            return "";
        }
    }

    function updateAddressBar(method = "replaceState") {
        if (!versionSelect.value) return;
        const url = new URL(window.location.href);
        url.hash = versionSelect.value;
        if (url.href === window.location.href) return;
        window.history[method](window.history.state, "", url);
    }

    function selectVersionFromAddressBar() {
        const key = currentVersionFromHash();
        const hasMatchingOption = Array.from(versionSelect.options).some(option => option.value === key);
        const nextValue = hasMatchingOption ? key : versionSelect.options[0].value;

        if (versionSelect.value !== nextValue) {
            versionSelect.value = nextValue;
            versionSelect.dispatchEvent(new Event("change", { bubbles: true }));
        }

        updateAddressBar("replaceState");
    }

    versionSelect.addEventListener("change", () => {
        updateAddressBar("pushState");
    });

    window.addEventListener("hashchange", selectVersionFromAddressBar);
    window.addEventListener("popstate", selectVersionFromAddressBar);

    selectVersionFromAddressBar();
})();
