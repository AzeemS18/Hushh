// ===================== SHARED OLLAMA UTILITY =====================
const OLLAMA = {
    url: 'http://localhost:11434/api/generate',
    model: 'llama3.2',
    system: `You are an expert placement prep assistant for software engineering interviews.
Help students with DSA, System Design, DBMS, OS, Computer Networks, and behavioral questions.
Be concise, structured, and student-friendly.`
};

async function callOllama(prompt, onChunk = null, raw = false, temperature = 0.7) {
    const body = {
        model: OLLAMA.model,
        prompt: raw ? prompt : `${OLLAMA.system}\n\nUser: ${prompt}\n\nAssistant:`,
        stream: !!onChunk,
        options: {
            temperature: temperature,
            seed: temperature > 0 ? Math.floor(Math.random() * 1000000) : 42
        }
    };

    try {
        const res = await fetch(OLLAMA.url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        if (!res.ok) throw new Error('Ollama HTTP error');

        if (onChunk) {
            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let fullText = "";

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split('\n');

                for (const line of lines) {
                    if (!line.trim()) continue;
                    try {
                        const json = JSON.parse(line);
                        if (json.response) {
                            fullText += json.response;
                            onChunk(json.response, fullText);
                        }
                    } catch (e) {
                        console.error('Error parsing JSON chunk', e);
                    }
                }
            }
            return fullText;
        } else {
            const data = await res.json();
            return data.response.trim();
        }
    } catch (e) {
        console.error('Ollama Call Failed:', e);
        throw e;
    }
}

function ollamaErr(container, msg) {
    container.innerHTML = `<div style="padding:24px;text-align:center;color:var(--danger)">
    <strong>⚠️ Ollama not reachable</strong><br><br>
    <code style="background:var(--gray-100);padding:6px 12px;border-radius:6px;font-size:0.8rem">ollama serve</code><br><br>
    <code style="background:var(--gray-100);padding:6px 12px;border-radius:6px;font-size:0.8rem">ollama pull ${OLLAMA.model}</code>
</div>`;
}
