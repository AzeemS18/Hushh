// ===================== PLACEMENT GUIDE CHATBOT =====================
let chatOpen = false;

function toggleChat() {
    chatOpen = !chatOpen;
    const panel = document.getElementById('chat-panel');
    const unread = document.getElementById('chat-unread');
    if (panel) panel.classList.toggle('open', chatOpen);
    if (unread) unread.style.display = 'none';

    const msgs = document.getElementById('chat-messages');
    if (chatOpen && msgs && msgs.children.length === 0) {
        botMsg("👋 Hi! I'm your **Ollama-powered Assistant**.\\n\\nI can:\\n- Generate **MCQ questions**\\n- Give **coding problems**\\n- Explain any **DSA / System Design** topic\\n\\nWhat do you want to practice?");
    }
}

function pgSendQuick(text) {
    const input = document.getElementById('pg-input');
    if (input) {
        input.value = text;
        pgSendMessage();
    }
}

async function pgSendMessage() {
    const inp = document.getElementById('pg-input');
    if (!inp) return;
    const text = inp.value.trim();
    if (!text) return;

    inp.value = '';
    inp.style.height = 'auto';

    pgAddMessage('user', text);

    const botMsgId = 'pg-bot-' + Date.now();
    pgAddMessage('bot', '', botMsgId);
    const botBubble = document.getElementById(botMsgId);
    if (!botBubble) return;
    const botContent = botBubble.querySelector('.pg-bubble-content');
    botContent.innerHTML = '<div class="typing"><span></span><span></span><span></span></div>';

    try {
        let firstChunk = true;
        await callOllama(text, (chunk, full) => {
            if (firstChunk) {
                botContent.innerHTML = '';
                firstChunk = false;
            }
            botContent.innerHTML = full
                .replace(/\\n/g, '<br>')
                .replace(/\\*\\*(.*?)\\*\\*/g, '<strong>$1</strong>')
                .replace(/`(.*?)`/g, '<code>$1</code>');

            const container = document.getElementById('pg-messages');
            if (container) container.scrollTop = container.scrollHeight;
        });
        ivAddMcpLog('placement_guide_chat', 'SUCCESS');
    } catch (e) {
        botContent.innerHTML = `<span style="color:var(--danger)">⚠️ Error: Could not reach Ollama.</span>`;
    }
}

function pgAddMessage(sender, text, id) {
    const container = document.getElementById('pg-messages');
    if (!container) return;

    const welcome = container.querySelector('div[style*="text-align:center"]');
    if (welcome) welcome.style.display = 'none';

    const msgRow = document.createElement('div');
    msgRow.id = id || '';
    msgRow.style.cssText = `display:flex;gap:16px;max-width:900px;width:100%;margin:0 auto;flex-direction:${sender === 'user' ? 'row-reverse' : 'row'};align-items:flex-start`;

    const avatar = document.createElement('div');
    avatar.style.cssText = `width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:0.8rem;flex-shrink:0;${sender === 'user' ? 'background:var(--gray-200);color:var(--text-primary)' : 'background:var(--primary);color:white'}`;
    avatar.textContent = sender === 'user' ? 'YOU' : 'AI';

    const bubble = document.createElement('div');
    bubble.style.cssText = `padding:16px 20px;border-radius:${sender === 'user' ? '20px 4px 20px 20px' : '4px 20px 20px 20px'};max-width:75%;font-size:0.95rem;line-height:1.7;background:${sender === 'user' ? 'var(--primary)' : 'var(--bg-secondary)'};color:${sender === 'user' ? 'white' : 'var(--text-primary)'};border:${sender === 'user' ? 'none' : '1px solid var(--border-color)'};box-shadow:var(--shadow-sm)`;

    const content = document.createElement('div');
    content.className = 'pg-bubble-content';
    content.textContent = text;
    bubble.appendChild(content);

    msgRow.appendChild(avatar);
    msgRow.appendChild(bubble);
    container.appendChild(msgRow);
    container.scrollTop = container.scrollHeight;
}

// Float logic
function sendMessage() {
    const inp = document.getElementById('chat-input');
    if (!inp) return;
    const text = inp.value.trim();
    if (!text) return;
    inp.value = '';
    sendText(text);
}

function sendChip(el) { sendText(el.textContent.trim()); }

async function sendText(userText) {
    userMsg(userText);
    showTyping();
    await askOllama(userText);
}

async function askOllama(userText) {
    try {
        await callOllama(userText, (chunk, full) => {
            const indicator = document.getElementById('typing-indicator');
            if (indicator) indicator.remove();

            // Check if we already added the bot message bubble
            let botBubble = document.getElementById('current-bot-response');
            if (!botBubble) {
                botBubble = document.createElement('div');
                botBubble.id = 'current-bot-response';
                botBubble.className = 'chat-msg bot';
                document.getElementById('chat-messages').appendChild(botBubble);
            }

            const html = full
                .replace(/\\*\\*(.*?)\\*\\*/g, '<strong>$1</strong>')
                .replace(/`(.*?)`/g, '<code style="background:var(--gray-200);padding:2px 6px;border-radius:3px;font-family:monospace;font-size:0.75rem">$1</code>')
                .replace(/\\n/g, '<br>');
            botBubble.innerHTML = `<div class="chat-avatar" style="width:24px;height:24px;font-size:0.6rem;flex-shrink:0">AI</div><div class="chat-bubble">${html}</div>`;

            const msgs = document.getElementById('chat-messages');
            msgs.scrollTop = msgs.scrollHeight;
        }, true);

        const finalBubble = document.getElementById('current-bot-response');
        if (finalBubble) finalBubble.id = ''; // Clear ID for next message

    } catch (err) {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) indicator.remove();
        botMsg(`⚠️ **Ollama not reachable.**`);
    }
}

function userMsg(text) {
    const el = document.createElement('div');
    el.className = 'chat-msg user';
    el.innerHTML = `<div class="chat-bubble">${text}</div>`;
    appendMsg(el);
}

function botMsg(text) {
    const el = document.createElement('div');
    el.className = 'chat-msg bot';
    const html = text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/`(.*?)`/g, '<code style="background:var(--gray-200);padding:2px 6px;border-radius:3px;font-family:monospace;font-size:0.75rem">$1</code>')
        .replace(/\n/g, '<br>');
    el.innerHTML = `<div class="chat-avatar" style="width:24px;height:24px;font-size:0.6rem;flex-shrink:0">AI</div><div class="chat-bubble">${html}</div>`;
    appendMsg(el);
}

function showTyping() {
    const el = document.createElement('div');
    el.className = 'chat-msg bot'; el.id = 'typing-indicator';
    el.innerHTML = `<div class="chat-avatar" style="width:24px;height:24px;font-size:0.6rem;flex-shrink:0">AI</div><div class="chat-bubble"><div class="typing"><span></span><span></span><span></span></div></div>`;
    appendMsg(el);
}

function appendMsg(el) {
    const msgs = document.getElementById('chat-messages');
    if (msgs) {
        msgs.appendChild(el);
        msgs.scrollTop = msgs.scrollHeight;
    }
}
