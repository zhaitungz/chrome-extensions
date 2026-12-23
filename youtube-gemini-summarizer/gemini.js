chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "EXECUTE_PROMPT") {
        autoChat(request.prompt);
    }
});

function autoChat(text) {
    // Tìm khung chat trên trang web chính thức
    const editor = document.querySelector('rich-textarea div[contenteditable="true"]') || 
                   document.querySelector('div[contenteditable="true"]');
    
    if (!editor) return;

    editor.focus();
    
    // Xóa trắng và điền lệnh
    document.execCommand('selectAll', false, null);
    document.execCommand('insertText', false, text);
    
    // Kích hoạt sự kiện để nút Gửi sáng lên
    editor.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
    
    // Tự động bấm gửi sau 500ms
    setTimeout(() => {
        const sendBtn = document.querySelector('button[aria-label="Send message"]');
        if (sendBtn && !sendBtn.disabled) {
            sendBtn.click();
        } else {
            // Giả lập Enter nếu không tìm thấy nút
            editor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true }));
        }
    }, 500);
}