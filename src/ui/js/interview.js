// ===================== MOCK INTERVIEW ENGINE =====================
let ivState = {
    role: '', type: '', total: 8, current: 0,
    scores: [], history: [], active: false
};

function ivAddMsg(sender, text, isAI) {
    const chat = document.getElementById('iv-chat');
    if (!chat) return;
    const el = document.createElement('div');
    el.style.cssText = `display:flex;gap:10px;align-items:flex-start;\${isAI ? '' : 'flex-direction:row-reverse'}`;
    const avatar = `<div style="width:32px;height:32px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:0.7rem;\${isAI ? 'background:var(--primary);color:white' : 'background:var(--gray-200);color:var(--text-primary)'}">\${isAI ? 'AI' : 'You'}</div>`;
    const bubble = `<div style="max-width:85%;padding:12px 16px;border-radius:\${isAI ? '4px 16px 16px 16px' : '16px 4px 16px 16px'};font-size:0.875rem;line-height:1.7;\${isAI ? 'background:var(--bg-primary);border:1px solid var(--border-color);color:var(--text-primary)' : 'background:var(--primary);color:white'}">\${text.replace(/\\n/g, '<br>')}</div>`;
    el.innerHTML = avatar + bubble;
    chat.appendChild(el);
    chat.scrollTop = chat.scrollHeight;
}

function ivAddTyping() {
    const chat = document.getElementById('iv-chat');
    if (!chat) return;
    const el = document.createElement('div');
    el.id = 'iv-typing';
    el.style.cssText = 'display:flex;gap:10px;align-items:flex-start';
    el.innerHTML = `<div style="width:32px;height:32px;border-radius:50%;flex-shrink:0;background:var(--primary);display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:0.7rem">AI</div><div style="padding:12px 16px;background:var(--bg-primary);border:1px solid var(--border-color);border-radius:4px 16px 16px 16px"><div class="typing"><span></span><span></span><span></span></div></div>`;
    chat.appendChild(el);
    chat.scrollTop = chat.scrollHeight;
}

function ivRemoveTyping() {
    const t = document.getElementById('iv-typing');
    if (t) t.remove();
}

function ivUpdateScore() {
    if (!ivState.scores.length) return;
    const avg = ivState.scores.reduce((a, b) => a + b, 0) / ivState.scores.length;
    const pct = Math.round((avg / 10) * 100);
    const pctEl = document.getElementById('iv-score-pct');
    const barEl = document.getElementById('iv-score-bar');
    const answeredEl = document.getElementById('iv-answered');
    const avgEl = document.getElementById('iv-avg');

    if (pctEl) pctEl.textContent = pct + '%';
    if (barEl) barEl.style.width = pct + '%';
    if (answeredEl) answeredEl.textContent = ivState.scores.length;
    if (avgEl) avgEl.textContent = avg.toFixed(1) + ' / 10';
}

async function startInterview() {
    const roleEl = document.getElementById('iv-role');
    const typeEl = document.getElementById('iv-type');
    const roundsEl = document.getElementById('iv-rounds');

    if (!roleEl || !typeEl || !roundsEl) return;

    const role = roleEl.value;
    const type = typeEl.value;
    const total = parseInt(roundsEl.value);

    ivState = { role, type, total, current: 0, scores: [], history: [], active: true };

    document.getElementById('iv-welcome').style.display = 'none';
    document.getElementById('iv-panel').style.display = 'block';
    const reportEl = document.getElementById('iv-report');
    if (reportEl) reportEl.style.display = 'none';

    document.getElementById('iv-chat').innerHTML = '';
    document.getElementById('iv-q-total').textContent = total;
    document.getElementById('iv-q-num').textContent = 0;
    document.getElementById('iv-score-pct').textContent = '—';
    document.getElementById('iv-score-bar').style.width = '0%';
    document.getElementById('iv-answered').textContent = '0';
    document.getElementById('iv-avg').textContent = '—';
    document.getElementById('iv-answer').value = '';
    document.getElementById('iv-input-area').style.display = 'flex';

    ivAddMsg('AI', `Welcome! I'm your AI interviewer for the **\${role}** position.\\n\\nThis will be a **\${type}** interview with \${total} questions. Take your time, think out loud, and answer thoroughly.\\n\\nLet's begin!`, true);

    await ivAskNext();
}

async function ivAskNext() {
    if (ivState.current >= ivState.total) { endInterview(); return; }
    ivState.current++;
    document.getElementById('iv-q-num').textContent = ivState.current;
    ivAddTyping();

    const historyText = ivState.history.length
        ? '\\n\\nPrevious questions asked:\\n' + ivState.history.map((h, i) => `\${i + 1}. \${h.q}`).join('\\n')
        : '';

    const prompt = `You are a professional interviewer for a \${ivState.role} position.
Generate question #\${ivState.current} of \${ivState.total} for a \${ivState.type} interview.
\${historyText}
Rules:
- Ask a DIFFERENT question from the ones above
- For Technical: ask about skills relevant to \${ivState.role}
- For HR: ask behavioral/situational questions
- For Mixed: alternate technical and behavioral
- For Aptitude: ask logical/quantitative problems
- Keep the question clear and under 3 sentences
- Output ONLY the question, no preamble or "Question X:" prefix`;

    try {
        let currentQ = "";
        const q = await callOllama(prompt, (chunk, full) => {
            if (!currentQ) {
                ivRemoveTyping();
                ivAddMsg('AI', '', true);
            }
            currentQ = full;
            const lastBubble = document.querySelector('#iv-chat > div:last-child > div:last-child');
            if (lastBubble) lastBubble.innerHTML = full.replace(/\\n/g, '<br>');
        }, true);
        ivState.history.push({ q: q.trim(), a: '' });
        document.getElementById('iv-answer').focus();
    } catch {
        ivRemoveTyping();
        ivAddMsg('AI', '⚠️ Ollama not reachable. Make sure ollama serve is running.', true);
    }
}

async function submitAnswer() {
    if (!ivState.active) return;
    const ansEl = document.getElementById('iv-answer');
    const answer = ansEl.value.trim();
    if (!answer) { ansEl.style.borderColor = 'var(--danger)'; return; }
    ansEl.style.borderColor = '';
    ivAddMsg('You', answer, false);
    ansEl.value = '';

    const lastQ = ivState.history[ivState.history.length - 1];
    lastQ.a = answer;

    ivAddTyping();

    const evalPrompt = `You are a professional interviewer evaluating a candidate for \${ivState.role}.

Question: \${lastQ.q}
Candidate's Answer: \${answer}

Evaluate the answer and respond ONLY with valid JSON, no extra text:
{
  "score": 7,
  "feedback": "2-3 sentence specific feedback on what was good and what could be improved",
  "next_prompt": "One encouraging sentence to transition to the next question"
}
Score from 1-10 (1=poor, 10=excellent). Be fair but demanding.`;

    try {
        const raw = await callOllama(evalPrompt, null, true);
        ivRemoveTyping();
        const startIdx = raw.indexOf('{'), endIdx = raw.lastIndexOf('}');
        const ev = JSON.parse(raw.slice(startIdx, endIdx + 1));

        ivState.scores.push(ev.score);
        ivUpdateScore();

        const scoreColor = ev.score >= 7 ? '#10b981' : ev.score >= 5 ? '#f59e0b' : '#ef4444';
        ivAddMsg('AI', `<span style="font-weight:700;color:\${scoreColor}">Score: \${ev.score}/10</span>\\n\\n\${ev.feedback}\\n\\n\${ivState.current < ivState.total ? ev.next_prompt : 'That was the last question!'}`, true);

        if (ivState.current < ivState.total) {
            setTimeout(ivAskNext, 1500);
        } else {
            setTimeout(endInterview, 2000);
        }
    } catch {
        ivRemoveTyping();
        ivAddMsg('AI', '⚠️ Could not evaluate. Ollama may be busy. Try again.', true);
    }
}

async function skipQuestion() {
    ivState.scores.push(0);
    ivState.history[ivState.history.length - 1].a = '[Skipped]';
    ivUpdateScore();
    ivAddMsg('AI', '⏭️ Question skipped. Moving on...', true);
    if (ivState.current < ivState.total) {
        setTimeout(ivAskNext, 800);
    } else {
        setTimeout(endInterview, 1000);
    }
}

async function endInterview() {
    ivState.active = false;
    document.getElementById('iv-input-area').style.display = 'none';
    document.getElementById('iv-panel').style.display = 'none';
    document.getElementById('iv-report').style.display = 'block';

    const reportBody = document.getElementById('iv-report-body');
    reportBody.innerHTML = '<span style="color:var(--primary)">⏳ Generating your interview report...</span>';

    const avgScore = ivState.scores.length
        ? (ivState.scores.reduce((a, b) => a + b, 0) / ivState.scores.length).toFixed(1)
        : 0;

    const qaText = ivState.history.map((h, i) =>
        `Q\${i + 1}: \${h.q}\\nAnswer: \${h.a || '[Skipped]'}\\n`).join('\\n');

    const reportPrompt = `You conducted a \${ivState.type} interview for \${ivState.role} with \${ivState.total} questions.

Questions and Answers:
\${qaText}

Average score: \${avgScore}/10

Write a comprehensive interview report covering:
1. Overall Performance (with final verdict: HIRE/CONSIDER/REJECT)
2. Key Strengths (2-3 bullet points)
3. Areas for Improvement (2-3 bullet points)
4. Specific Recommendations for this candidate
5. Suggested topics to study before next interview

Be professional, specific, and constructive. Use plain text.`;

    try {
        const report = await callOllama(reportPrompt, (chunk, full) => {
            reportBody.innerHTML = `<div style="margin-bottom:16px;padding:12px;background:var(--primary-bg);border-radius:8px;display:flex;gap:20px">
            <span>📊 <strong>Questions:</strong> \${ivState.total}</span>
            <span>✅ <strong>Answered:</strong> \${ivState.scores.filter(s => s > 0).length}</span>
            <span>⭐ <strong>Avg Score:</strong> \${avgScore}/10</span>
            <span>🎯 <strong>Role:</strong> \${ivState.role}</span>
        </div>
        <div style="white-space:pre-wrap;line-height:1.9">\${full}</div>`;
        }, true);
        ivAddMcpLog('mock_interview_report', 'SUCCESS');
    } catch {
        reportBody.textContent = '⚠️ Could not generate report. Ollama not reachable.';
    }
}

function resetInterview() {
    document.getElementById('iv-report').style.display = 'none';
    document.getElementById('iv-welcome').style.display = 'block';
    document.getElementById('iv-panel').style.display = 'none';
    ivState = { role: '', type: '', total: 8, current: 0, scores: [], history: [], active: false };
}

// ===================== MOCK INTERVIEW — TEST MODE ENGINE =====================

function ivSwitchTab(tab) {
    const isLive = tab === 'live';
    const liveContent = document.getElementById('iv-live-content');
    const testContent = document.getElementById('iv-test-content');
    const setupBar = document.getElementById('interview-setup-bar');

    if (liveContent) liveContent.style.display = isLive ? 'block' : 'none';
    if (testContent) testContent.style.display = isLive ? 'none' : 'block';
    if (setupBar) setupBar.style.display = isLive ? 'flex' : 'none';

    const tl = document.getElementById('iv-tab-live');
    const tt = document.getElementById('iv-tab-test');
    if (tl) tl.style.cssText = `padding:10px 24px;border:none;background:none;cursor:pointer;font-size:0.875rem;font-weight:\${isLive ? '600' : '500'};color:\${isLive ? 'var(--primary)' : 'var(--text-muted)'};border-bottom:2px solid \${isLive ? 'var(--primary)' : 'transparent'};margin-bottom:-2px`;
    if (tt) tt.style.cssText = `padding:10px 24px;border:none;background:none;cursor:pointer;font-size:0.875rem;font-weight:\${!isLive ? '600' : '500'};color:\${!isLive ? 'var(--primary)' : 'var(--text-muted)'};border-bottom:2px solid \${!isLive ? 'var(--primary)' : 'transparent'};margin-bottom:-2px`;
}

function ivtUpdateInfo() {
    const sel = document.getElementById('ivt-role');
    if (!sel) return;
    const isIT = sel.value === 'IT';
    const infoEl = document.getElementById('ivt-info');
    if (infoEl) {
        infoEl.innerHTML = isIT
            ? '💻 <strong>IT Sector:</strong> 5 MCQ × 10 marks + 1 Coding × 50 marks = <strong>100 marks</strong>'
            : '⚙️ <strong>Core/Other:</strong> 10 MCQ × 10 marks = <strong>100 marks</strong>';
    }
}

let ivtSess = { name: '', role: '', roleName: '', isIT: false, phase: 'mcq', qNum: 0, totalMCQ: 0, score: 0, breakdown: [] };
let ivtCodingEditor = null;

function ivtStart() {
    const sel = document.getElementById('ivt-role');
    if (!sel) return;
    const roleName = sel.options[sel.selectedIndex].text;
    const isIT = sel.value === 'IT';
    const name = document.getElementById('ivt-name').value.trim() || 'Student';
    ivtSess = { name, role: sel.value, roleName, isIT, phase: 'mcq', qNum: 0, totalMCQ: isIT ? 5 : 10, score: 0, breakdown: [] };

    document.getElementById('ivt-setup').style.display = 'none';
    document.getElementById('ivt-test').style.display = 'block';
    document.getElementById('ivt-result').style.display = 'none';
    document.getElementById('ivt-s-name').textContent = name;
    document.getElementById('ivt-s-role').textContent = roleName;
    ivtUpdateSidebar();
    ivtNextQuestion();
}

function ivtUpdateSidebar() {
    document.getElementById('ivt-s-qnum').textContent = ivtSess.phase === 'coding' ? 'Coding' : `\${ivtSess.qNum}/\${ivtSess.totalMCQ}`;
    document.getElementById('ivt-s-score').textContent = ivtSess.score;
    document.getElementById('ivt-s-bar').style.width = ivtSess.score + '%';
    const roundInfo = document.getElementById('ivt-round-info');
    if (roundInfo) {
        roundInfo.innerHTML = ivtSess.phase === 'coding'
            ? '<div>🖥️ <strong>Coding Round</strong></div><div style="margin-top:6px;color:var(--primary)">50 marks</div>'
            : `<div>📝 <strong>MCQ Round</strong></div><div>Q\${ivtSess.qNum} of \${ivtSess.totalMCQ} (10 marks)</div>\${ivtSess.isIT ? '<div style="margin-top:6px;color:var(--primary)">+ Coding round (50 marks)</div>' : ''}`;
    }
}

async function ivtNextQuestion() {
    if (ivtSess.phase === 'mcq' && ivtSess.qNum >= ivtSess.totalMCQ) {
        if (ivtSess.isIT) { ivtSess.phase = 'coding'; ivtUpdateSidebar(); ivtCodingRound(); return; }
        else { ivtFinish(); return; }
    }
    if (ivtSess.phase === 'coding') { ivtFinish(); return; }

    ivtSess.qNum++;
    ivtUpdateSidebar();

    const qEl = document.getElementById('ivt-question-area');
    qEl.innerHTML = `<div style="padding:40px;text-align:center;color:var(--text-muted)">
        <div class="typing" style="justify-content:center"><span></span><span></span><span></span></div>
        <div style="margin-top:12px;font-size:0.875rem">Loading Q\${ivtSess.qNum}/\${ivtSess.totalMCQ}...</div></div>`;

    const topic = ivtSess.isIT
        ? `\${ivtSess.roleName} technical knowledge (DSA, OOP, System Design, or relevant CS)`
        : `\${ivtSess.roleName} core subject knowledge`;

    const prompt = `Generate MCQ #\${ivtSess.qNum} of \${ivtSess.totalMCQ} about "\${topic}" for a placement exam.
Respond ONLY with valid JSON:
{"question":"...","options":["A. ...","B. ...","C. ...","D. ..."],"answer":0,"explanation":"Brief."}
0-based answer index. No repeated questions.`;

    try {
        const raw = await callOllama(prompt, null, true);
        const startIdx = raw.indexOf('{');
        const endIdx = raw.lastIndexOf('}');
        const j = JSON.parse(raw.slice(startIdx, endIdx + 1));
        const optsHtml = j.options.map((o, i) =>
            `<div class="option" data-idx="\${i}" data-ans="\${j.answer}" data-exp="\${encodeURIComponent(j.explanation)}" onclick="ivtCheckAnswer(this)">
                <div class="option-label">\${String.fromCharCode(65 + i)}</div>\${o.replace(/^[A-D]\\.\\s*/, '')}
            </div>`).join('');

        qEl.innerHTML = `<div class="question-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
                <span class="badge badge-primary">\${ivtSess.roleName}</span>
                <span class="text-xs text-muted">Q\${ivtSess.qNum}/\${ivtSess.totalMCQ} · 10 marks</span>
            </div>
            <div class="question-text">\${j.question}</div>
            <div class="options-list">\${optsHtml}</div>
            <div id="ivt-feedback" style="margin-top:16px"></div>
            <div class="flex justify-between mt-lg">
                <button class="btn btn-outline btn-sm" onclick="ivtSkip()">Skip</button>
            </div>
        </div>`;
    } catch (e) { ollamaErr(qEl, e); }
}

function ivtCheckAnswer(el) {
    el.closest('.options-list').querySelectorAll('.option').forEach(o => o.onclick = null);
    const chosen = parseInt(el.dataset.idx), correct = parseInt(el.dataset.ans);
    const exp = decodeURIComponent(el.dataset.exp);
    el.classList.add(chosen === correct ? 'correct' : 'wrong');
    if (chosen !== correct) el.closest('.options-list').querySelectorAll('.option')[correct].classList.add('correct');

    const earned = chosen === correct ? 10 : 0;
    ivtSess.score += earned;
    ivtSess.breakdown.push({ q: ivtSess.qNum, earned, max: 10, correct: chosen === correct });
    ivtUpdateSidebar();

    document.getElementById('ivt-feedback').innerHTML =
        `<div style="padding:12px;border-radius:8px;font-size:0.875rem;background:\${chosen === correct ? '#d1fae5' : '#fecaca'};color:\${chosen === correct ? '#065f46' : '#991b1b'}">
            \${chosen === correct ? '✅ Correct! +10 marks' : '❌ Wrong. 0 marks'} — \${exp}</div>`;
    setTimeout(ivtNextQuestion, 1800);
}

function ivtSkip() {
    ivtSess.breakdown.push({ q: ivtSess.qNum, earned: 0, max: 10, correct: false, skipped: true });
    ivtNextQuestion();
}

async function ivtCodingRound() {
    const qEl = document.getElementById('ivt-question-area');
    qEl.innerHTML = `<div style="padding:40px;text-align:center;color:var(--text-muted)">
        <div class="typing" style="justify-content:center"><span></span><span></span><span></span></div>
        <div style="margin-top:12px">Generating coding problem (50 marks)...</div></div>`;

    const prompt = `Generate an easy coding problem for a \${ivtSess.roleName} placement exam.
Respond ONLY with valid JSON:
{"title":"...","description":"Clear 3-sentence problem.","example":{"input":"...","output":"..."},"hint":"..."}`;

    try {
        const raw = await callOllama(prompt, null, true);
        const startIdx = raw.indexOf('{');
        const endIdx = raw.lastIndexOf('}');
        const p = JSON.parse(raw.slice(startIdx, endIdx + 1));

        qEl.innerHTML = `<div class="question-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
                <span class="badge badge-warning">Coding Round</span>
                <span class="text-xs text-muted">50 marks</span>
            </div>
            <div style="font-size:1.05rem;font-weight:600;margin-bottom:12px">\${p.title}</div>
            <div style="font-size:0.875rem;line-height:1.7;margin-bottom:16px">\${p.description}</div>
            <div style="background:var(--gray-100);border-radius:8px;padding:12px;margin-bottom:16px;font-size:0.8rem;font-family:monospace">
                <div><strong>Input:</strong> \${p.example.input}</div>
                <div><strong>Output:</strong> \${p.example.output}</div>
            </div>
            <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:16px">💡 \${p.hint}</div>
            <div style="background:#282a36;border-radius:8px;overflow:hidden;margin-bottom:12px">
                <div style="padding:8px 14px;background:#181825;font-size:0.75rem;color:#6c7086;font-family:monospace">your solution</div>
                <div id="ivt-coding-mount"></div>
            </div>
            <div style="display:flex;gap:8px">
                <button class="btn btn-primary" style="flex:1" onclick="ivtSubmitCode('\${encodeURIComponent(p.title + '. ' + p.description)}')">Submit &amp; Get Score</button>
                <button class="btn btn-outline" onclick="ivtFinish()">Skip (0 marks)</button>
            </div>
            <div id="ivt-coding-feedback" style="margin-top:12px"></div>
        </div>`;

        if (typeof CodeMirror !== 'undefined') {
            ivtCodingEditor = CodeMirror(document.getElementById('ivt-coding-mount'), {
                value: '# Write your solution here\\ndef solution():\\n    pass\\n',
                mode: 'python', theme: 'dracula', lineNumbers: true, autoCloseBrackets: true
            });
            ivtCodingEditor.setSize('100%', '200px');
        }
    } catch (e) { ollamaErr(qEl, e); }
}

async function ivtSubmitCode(encodedProblem) {
    const code = ivtCodingEditor ? ivtCodingEditor.getValue().trim() : '';
    const fb = document.getElementById('ivt-coding-feedback');
    if (!code || code.includes('pass')) { fb.innerHTML = `<div style="color:var(--danger)">Write a solution first.</div>`; return; }
    fb.innerHTML = `<div style="color:var(--primary)">⏳ Evaluating...</div>`;

    const prompt = `Problem: \${decodeURIComponent(encodedProblem)}
Code: \`\`\`\\n\${code}\\n\`\`\`
Score out of 50. Respond ONLY JSON: {"score":35,"verdict":"PASS","feedback":"2 sentences"}`;

    try {
        const raw = await callOllama(prompt, null, true);
        const startIdx = raw.indexOf('{');
        const endIdx = raw.lastIndexOf('}');
        const ev = JSON.parse(raw.slice(startIdx, endIdx + 1));
        const coding = Math.min(50, Math.max(0, parseInt(ev.score) || 0));
        ivtSess.score += coding;
        ivtSess.breakdown.push({ q: 'Coding', earned: coding, max: 50, correct: coding > 25, verdict: ev.verdict });
        ivtUpdateSidebar();
        fb.innerHTML = `<div style="padding:12px;border-radius:8px;background:\${coding >= 25 ? '#d1fae5' : '#fecaca'};color:\${coding >= 25 ? '#065f46' : '#991b1b'}">
            <strong>\${ev.verdict} — \${coding}/50 marks</strong><br>\${ev.feedback}</div>`;
        document.querySelectorAll('#ivt-question-area button').forEach(b => b.disabled = true);
        setTimeout(ivtFinish, 2500);
    } catch (e) { fb.innerHTML = `<div style="color:var(--danger)">⚠️ Ollama not reachable. Click Skip.</div>`; }
}

function ivtFinish() {
    const testEl = document.getElementById('ivt-test');
    const resultEl = document.getElementById('ivt-result');
    if (testEl) testEl.style.display = 'none';
    if (resultEl) resultEl.style.display = 'block';

    const pct = ivtSess.score;
    const grade = pct >= 90 ? 'A+' : pct >= 75 ? 'A' : pct >= 60 ? 'B' : pct >= 45 ? 'C' : 'D';
    const color = pct >= 60 ? 'var(--success)' : pct >= 45 ? 'var(--warning)' : 'var(--danger)';

    const resBody = document.getElementById('ivt-result-body');
    if (resBody) {
        resBody.innerHTML = `
            <div style="text-align:center;padding:24px 0">
                <div style="font-size:3rem;font-weight:800;color:${color}">${ivtSess.score}<span style="font-size:1.5rem;color:var(--text-muted)">/100</span></div>
                <div style="font-size:1.5rem;font-weight:700;margin:8px 0">${grade}</div>
                <div style="color:var(--text-muted);font-size:0.875rem">${ivtSess.name} · ${ivtSess.roleName}</div>
            </div>
            <hr style="border:none;border-top:1px solid var(--border-color);margin:16px 0">
            <div style="display:flex;flex-direction:column;gap:6px;font-size:0.8rem">
                ${ivtSess.breakdown.map(b => `<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--border-color)">
                    <span style="color:var(--text-muted)">Q${b.q}${b.skipped ? ' (skipped)' : ''}</span>
                    <span style="font-weight:600;color:${b.correct ? 'var(--success)' : 'var(--danger)'}">${b.earned}/${b.max} marks</span>
                </div>`).join('')}
            </div>`;
    }

    const scores = JSON.parse(localStorage.getItem('mcq_scores') || '[]');
    scores.push({
        name: ivtSess.name, domain: ivtSess.roleName,
        type: ivtSess.isIT ? 'IT (MCQ+Coding)' : 'Core (MCQ)',
        score: ivtSess.score, total: 100, pct, grade,
        date: new Date().toLocaleDateString('en-IN'),
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    });
    localStorage.setItem('mcq_scores', JSON.stringify(scores));
}

function ivtReset() {
    document.getElementById('ivt-setup').style.display = 'block';
    document.getElementById('ivt-test').style.display = 'none';
    document.getElementById('ivt-result').style.display = 'none';
    ivtCodingEditor = null;
}
