// ===================== CODING ENGINE =====================
let codeEditor = null;
let currentProblemText = '';

const LANG_STARTERS = {
    python: `# Write your solution here\ndef solution():\n    pass\n`,
    javascript: `// Write your solution here\nfunction solution() {\n    \n}\n`,
    java: `// Write your solution here\nclass Solution {\n    public void solve() {\n        \n    }\n}\n`,
    cpp: `// Write your solution here\n#include <bits/stdc++.h>\nusing namespace std;\n\nvoid solution() {\n    \n}\n`
};

const LANG_MODES = {
    python: 'python',
    javascript: 'javascript',
    java: 'text/x-java',
    cpp: 'text/x-c++src'
};

function initEditor() {
    if (codeEditor) return;
    const mount = document.getElementById('code-editor-mount');
    if (!mount) return;

    // Check if CodeMirror is loaded (it should be via CDN in the HTML)
    if (typeof CodeMirror === 'undefined') {
        console.error('CodeMirror not loaded');
        return;
    }

    codeEditor = CodeMirror(mount, {
        value: LANG_STARTERS.python,
        mode: 'python',
        theme: 'dracula',
        lineNumbers: true,
        matchBrackets: true,
        autoCloseBrackets: true,
        indentUnit: 4,
        tabSize: 4,
        indentWithTabs: false,
        lineWrapping: false,
        extraKeys: {
            'Tab': (cm) => cm.replaceSelection('    '),
            'Ctrl-/': 'toggleComment'
        }
    });
    codeEditor.setSize('100%', '340px');
}

function changeLang(lang) {
    if (!codeEditor) return;
    codeEditor.setOption('mode', LANG_MODES[lang] || lang);
    if (!codeEditor.getValue().trim() || Object.values(LANG_STARTERS).includes(codeEditor.getValue())) {
        codeEditor.setValue(LANG_STARTERS[lang] || '');
    }
}

function clearEditor() {
    if (!codeEditor) return;
    const lang = document.getElementById('code-lang').value;
    codeEditor.setValue(LANG_STARTERS[lang] || '');
}

function copyCode() {
    if (!codeEditor) return;
    navigator.clipboard.writeText(codeEditor.getValue()).then(() => {
        const btn = document.querySelector('[onclick="copyCode()"]');
        if (btn) { btn.textContent = 'Copied!'; setTimeout(() => btn.textContent = 'Copy', 1500); }
    });
}

function clearOutput() {
    const out = document.getElementById('code-output');
    if (out) out.innerHTML = '<span style="color:#6c7086">// Output cleared.</span>';
}

function setOutput(text, color) {
    const out = document.getElementById('code-output');
    if (!out) return;
    out.style.color = color || '#a6e3a1';
    out.textContent = text;
}

function setOutputLoading(msg) {
    const out = document.getElementById('code-output');
    if (!out) return;
    out.innerHTML = `<span style="color:#89b4fa">${msg}</span>`;
}

async function generateCodingProblem(diffHint) {
    const diff = diffHint || document.getElementById('coding-diff-select')?.value || 'medium';
    const area = document.getElementById('coding-area-select')?.value || 'Any';
    const container = document.getElementById('coding-problem-area');

    if (!container) return;

    container.innerHTML = `<div style="padding:40px;text-align:center;color:var(--text-muted)">
    <div class="typing" style="justify-content:center"><span></span><span></span><span></span></div>
    <div style="margin-top:12px;font-size:0.875rem">Generating ${diff} problem via Ollama...</div>
</div>`;

    const prompt = `You are a technical interviewer.
Generate a ${diff} coding interview problem${area !== 'Any' ? ` about ${area}` : ''}.
Respond ONLY with valid JSON, no extra text:
{
  "title": "...",
  "difficulty": "${diff}",
  "tags": ["tag1","tag2"],
  "description": "Full problem statement in 3-5 sentences.",
  "example": {"input": "...", "output": "..."},
  "constraints": ["constraint1","constraint2"],
  "hint": "One helpful hint.",
  "approach": "Optimal approach in 1-2 sentences.",
  "time_complexity": "O(...)",
  "space_complexity": "O(...)"
}`;

    try {
        const raw = await callOllama(prompt, null, true);
        const startIdx = raw.indexOf('{'), endIdx = raw.lastIndexOf('}');
        const p = JSON.parse(raw.slice(startIdx, endIdx + 1));
        const diffColor = p.difficulty === 'easy' ? 'badge-success' : p.difficulty === 'hard' ? 'badge-danger' : 'badge-warning';

        container.innerHTML = `
        <div class="card-header">
            <div>
                <div class="card-title">${p.title}</div>
                <div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap">
                    <span class="badge ${diffColor}">${p.difficulty}</span>
                    ${p.tags.map(t => `<span class="badge badge-primary">${t}</span>`).join('')}
                </div>
            </div>
            <button class="btn btn-sm btn-outline" onclick="generateCodingProblem()">New Problem</button>
        </div>
        <div class="card-body" style="font-size:0.875rem;color:var(--text-secondary);line-height:1.8">
            <p>${p.description}</p>
            <p style="margin-top:12px"><strong>Example:</strong></p>
            <div style="background:var(--gray-100);padding:12px;border-radius:8px;font-family:monospace;font-size:0.8rem;margin-top:6px">
                Input: ${p.example.input}<br>Output: ${p.example.output}
            </div>
            <p style="margin-top:12px"><strong>Constraints:</strong></p>
            <ul style="margin-top:6px;padding-left:20px;list-style:disc;color:var(--text-muted);font-size:0.825rem">
                ${p.constraints.map(c => `<li>${c}</li>`).join('')}
            </ul>
            <div style="margin-top:16px;padding:12px;background:var(--primary-bg);border-radius:8px;border-left:3px solid var(--primary)">
                💡 <strong>Hint:</strong> ${p.hint}
            </div>
            <div style="margin-top:12px;padding:12px;background:var(--gray-50);border-radius:8px;display:flex;gap:24px;font-size:0.8rem">
                <span>⏱ Time: <strong>${p.time_complexity}</strong></span>
                <span>🧠 Space: <strong>${p.space_complexity}</strong></span>
                <span>📌 Approach: ${p.approach}</span>
            </div>
        </div>`;

        // Store for review context
        currentProblemText = container.innerText;
        initEditor(); // Ensure editor is ready
    } catch (e) {
        ollamaErr(container, e);
    }
}

async function reviewCode() {
    if (!codeEditor) return;
    const code = codeEditor.getValue().trim();
    if (!code) { setOutput('⚠ Editor is empty. Write some code first!', '#f1fa8c'); return; }
    const lang = document.getElementById('code-lang')?.value || 'javascript';
    setOutputLoading('⏳ Ollama is reviewing your code...');

    const prompt = `Review this ${lang} code for a placement interview:
${currentProblemText ? 'Problem context:\n' + currentProblemText + '\n\n' : ''}
\`\`\`${lang}
${code}
\`\`\`

Provide:
1. Correctness assessment (does it solve the problem?)
2. Time complexity
3. Space complexity  
4. Up to 3 specific improvements
5. Overall verdict: PASS / NEEDS WORK / FAIL

Be direct and concise.`;

    try {
        await callOllama(prompt, (chunk, full) => {
            setOutput(full, '#cdd6f4');
        }, true);
    } catch (e) {
        setOutput('⚠ Ollama call failed. ' + e.message, '#ff5555');
    }
}

async function getHint() {
    if (!currentProblemText) { setOutput('⚠ Generate a problem first!', '#f1fa8c'); return; }
    setOutputLoading('💡 Getting hint from Ollama...');
    const prompt = `Problem:\n${currentProblemText}\n\nGive ONE helpful hint for solving this problem without giving away the full solution. Be brief (2-3 sentences).`;
    try {
        await callOllama(prompt, (chunk, full) => {
            setOutput('💡 HINT:\n\n' + full, '#f1fa8c');
        }, true);
    } catch (e) {
        setOutput('⚠ Ollama call failed.', '#ff5555');
    }
}

async function getSolution() {
    if (!currentProblemText) { setOutput('⚠ Generate a problem first!', '#f1fa8c'); return; }
    const lang = document.getElementById('code-lang')?.value || 'javascript';
    setOutputLoading('🔑 Generating solution from Ollama...');
    const prompt = `Problem:\n${currentProblemText}\n\nProvide an optimal ${lang} solution with brief comments explaining key steps.`;
    try {
        const result = await callOllama(prompt, (chunk, full) => {
            setOutput('🔑 SOLUTION:\n\n' + full, '#50fa7b');
        }, true);

        const codeMatch = result.match(/```[\w]*\n([\s\S]*?)```/);
        if (codeMatch && codeEditor) codeEditor.setValue(codeMatch[1].trim());
    } catch (e) {
        setOutput('⚠ Ollama call failed.', '#ff5555');
    }
}

// Initialize on load specifically for the coding page
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('code-editor-mount')) {
        initEditor();
    }
});
