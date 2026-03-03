// ===================== DOMAIN KNOWLEDGE =====================
async function explainTopic(topicName) {
    const panel = document.getElementById('knowledge-detail-panel');
    const overlay = document.getElementById('knowledge-overlay');
    if (overlay) overlay.style.display = 'flex';
    const titleEl = document.getElementById('knowledge-detail-title');
    if (titleEl) titleEl.textContent = topicName;
    if (panel) {
        panel.innerHTML = `<div style="padding:40px;text-align:center;color:var(--text-muted)">
        <div class="typing" style="justify-content:center"><span></span><span></span><span></span></div>
        <div style="margin-top:12px;font-size:0.875rem">Loading ${topicName} from Ollama...</div>
    </div>`;
    }

    const prompt = `Explain "${topicName}" for a software engineering placement interview. Cover:
1. What it is (1-2 sentences)
2. Key concepts and types (bullet points)
3. Time/space complexities if applicable
4. 2 common interview questions with brief answers
5. One real-world use case
Be concise and structured. Use plain text, no markdown symbols.`;

    try {
        await callOllama(prompt, (chunk, full) => {
            if (panel) panel.innerHTML = `<div style="font-size:0.875rem;line-height:1.8;color:var(--text-secondary);white-space:pre-wrap">${full}</div>`;
        });
    } catch (e) {
        if (panel) ollamaErr(panel, e);
    }
}

function closeKnowledgePanel() {
    const overlay = document.getElementById('knowledge-overlay');
    if (overlay) overlay.style.display = 'none';
}

function generateMCQQuestion(topic) {
    // Redirect to MCQ page with topic if needed
    window.location.href = `mcq.html?topic=${encodeURIComponent(topic)}`;
}
