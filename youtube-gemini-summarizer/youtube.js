const floatingButtons = new Map();
let lastUrl = location.href;

function clearAllButtons() {
    floatingButtons.forEach(({ btn }) => btn.remove());
    floatingButtons.clear();
}

function getThumbnailTarget(link) {
    // New YouTube: <a class="ytLockupViewModelContentImage"> wraps the thumbnail
    if (link.matches('a.ytLockupViewModelContentImage')) return link;
    if (link.querySelector('yt-thumbnail-view-model')) return link;
    // Old YouTube: <ytd-thumbnail> wrapper or <a id="thumbnail">
    const oldThumb = link.closest('ytd-thumbnail');
    if (oldThumb) return oldThumb;
    if (link.id === 'thumbnail' || link.matches('a#thumbnail')) return link;
    // Generic fallback: link contains a large video preview image
    const img = link.querySelector('img');
    if (img && (img.naturalWidth >= 200 || img.getBoundingClientRect().width >= 100)) return img;
    return null;
}

function updateFloatingButtons() {
    const links = document.querySelectorAll('a[href*="watch?v="]');

    links.forEach(link => {
        const target = getThumbnailTarget(link);
        if (!target) return; // not a thumbnail -> skip

        // Skip thumbnails inside the main player / navigation areas
        if (link.closest('ytd-player, #player, #masthead, #guide-inner-content')) return;

        const existing = floatingButtons.get(link);
        if (existing) {
            if (document.body.contains(existing.btn)) return;
            existing.btn.remove();
        }

        const btn = document.createElement('div');
        btn.className = 'yt-gemini-btn';
        btn.innerHTML = '\u2728 Sum';
        btn.title = 'Summarize with Gemini';

        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();

            btn.innerHTML = '\u23F3...';
            btn.style.setProperty('background-color', '#fbbc04', 'important');

            const fullUrl = link.href.startsWith('http')
                ? link.href
                : `https://www.youtube.com${link.href}`;

            chrome.runtime.sendMessage({
                action: "SEND_TO_GEMINI",
                url: fullUrl
            }, () => {
                setTimeout(() => {
                    btn.innerHTML = '\u2705';
                    btn.style.setProperty('background-color', '#34a853', 'important');
                    setTimeout(() => {
                        btn.innerHTML = '\u2728 Sum';
                        btn.style.setProperty('background-color', '#1a73e8', 'important');
                    }, 2000);
                }, 500);
            });
        });

        document.body.appendChild(btn);
        floatingButtons.set(link, { btn, target });
    });

    // Update position + clean up buttons whose link/thumbnail left the DOM
    floatingButtons.forEach((data, link) => {
        const { btn, target } = data;

        if (!document.body.contains(link)) {
            btn.remove();
            floatingButtons.delete(link);
            return;
        }

        const rect = target.getBoundingClientRect();
        if (rect.width > 50 && rect.height > 50 && target.offsetParent !== null) {
            btn.style.display = 'flex';
            btn.style.top = (rect.top + window.scrollY + 8) + 'px';
            btn.style.left = (rect.left + window.scrollX + 8) + 'px';
        } else {
            btn.style.display = 'none';
        }
    });
}

function loop() {
    if (location.href !== lastUrl) {
        lastUrl = location.href;
        clearAllButtons();
    }
    updateFloatingButtons();
    requestAnimationFrame(loop);
}

loop();
