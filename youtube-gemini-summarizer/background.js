chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "SEND_TO_GEMINI") {
        const promptText = `/youtube-summarizer ${request.url}`;

        // Luôn mở tab Gemini MỚI để input vào thread mới,
        // không ghi đè/chiếm dụng thread đang mở sẵn của người dùng.
        chrome.tabs.create({ url: "https://gemini.google.com/app" }, (newTab) => {
            // Chờ tab tải xong hoàn toàn rồi mới gửi lệnh
            chrome.tabs.onUpdated.addListener(function listener(tabId, info) {
                if (tabId === newTab.id && info.status === 'complete') {
                    chrome.tabs.onUpdated.removeListener(listener);

                    // Chờ thêm để framework React dựng xong khung chat
                    setTimeout(() => {
                        chrome.tabs.sendMessage(newTab.id, {
                            action: "EXECUTE_PROMPT",
                            prompt: promptText
                        });
                    }, 1500);
                }
            });
        });

        sendResponse({ status: "ok" });
    }
    return true;
});