// ===================== MCQ ASSESSMENT ENGINE =====================
let mcqConfig = { domain: '', count: 10, current: 0, scores: [] };
let mcqSession = { correct: 0, wrong: 0, total: 0 };

function setMcqCount(count, el) {
    mcqConfig.count = count;
    document.querySelectorAll('.mcq-count-btn').forEach(btn => btn.classList.replace('btn-primary', 'btn-outline'));
    el.classList.replace('btn-outline', 'btn-primary');
}

async function startMcqTest() {
    mcqConfig.domain = document.getElementById('mcq-domain-select').value;
    mcqConfig.current = 0;
    mcqSession = { correct: 0, wrong: 0, total: mcqConfig.count };

    document.getElementById('mcq-setup-container').style.display = 'none';
    document.getElementById('mcq-test-container').style.display = 'block';
    document.getElementById('mcq-results-container').style.display = 'none';

    document.getElementById('mcq-correct').textContent = '0';
    document.getElementById('mcq-wrong').textContent = '0';

    updateMcqProgress();
    await fetchNextMcq();
}

function updateMcqProgress() {
    const pct = (mcqConfig.current / mcqConfig.count) * 100;
    const bar = document.getElementById('mcq-progress-bar');
    const text = document.getElementById('mcq-progress-text');
    if (bar) bar.style.width = pct + '%';
    if (text) text.textContent = `Question ${mcqConfig.current} of ${mcqConfig.count}`;
}

async function fetchNextMcq() {
    mcqConfig.current++;
    updateMcqProgress();

    const qEl = document.getElementById('mcq-question-area');
    qEl.innerHTML = `<div style="padding:40px;text-align:center;color:var(--text-muted)">
    <div class="typing" style="justify-content:center"><span></span><span></span><span></span></div>
    <div style="margin-top:12px;font-size:0.875rem">Generating question ${mcqConfig.current}...</div></div>`;

    const prompt = `You are an expert placement prep assistant.
Generate a single, unique MCQ about "${mcqConfig.domain}" for a placement interview.
Difficulty: ${mcqConfig.current <= mcqConfig.count / 3 ? 'Easy' : mcqConfig.current <= (mcqConfig.count * 2) / 3 ? 'Medium' : 'Hard'}
Variety Token: ${Date.now()}-${mcqConfig.current}
Respond ONLY with valid JSON:
{"question":"...","options":["A. ...","B. ...","C. ...","D. ..."],"answer":0,"explanation":"Brief."}`;

    try {
        const raw = await callOllama(prompt, null, true);
        const startIdx = raw.indexOf('{');
        const endIdx = raw.lastIndexOf('}');
        const q = JSON.parse(raw.slice(startIdx, endIdx + 1));

        const optsHtml = q.options.map((o, i) =>
            `<div class="option" data-idx="${i}" data-ans="${q.answer}" data-exp="${encodeURIComponent(q.explanation)}" onclick="checkMCQAnswer(this)">
            <div class="option-label">${String.fromCharCode(65 + i)}</div>${o.replace(/^[A-D]\.\s*/, '')}
        </div>`).join('');

        qEl.innerHTML = `<div class="question-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
            <span class="badge badge-primary">${mcqConfig.domain}</span>
            <span class="text-xs text-muted">Progress: ${mcqConfig.current}/${mcqConfig.count}</span>
        </div>
        <div class="question-text">${q.question}</div>
        <div class="options-list" id="mcq-opts">${optsHtml}</div>
        <div id="mcq-feedback" style="margin-top:16px"></div>
        <div class="flex justify-end mt-lg" id="mcq-next-btn-area" style="display:none">
            <button class="btn btn-primary" onclick="handleMcqNext()">${mcqConfig.current < mcqConfig.count ? 'Next Question →' : 'See Results'}</button>
        </div>
    </div>`;
    } catch (e) {
        console.error(e);
        ollamaErr(qEl, e);
    }
}

function checkMCQAnswer(el) {
    const opts = el.closest('.options-list').querySelectorAll('.option');
    opts.forEach(o => o.onclick = null);

    const chosen = parseInt(el.dataset.idx), correct = parseInt(el.dataset.ans);
    const exp = decodeURIComponent(el.dataset.exp);

    el.classList.add(chosen === correct ? 'correct' : 'wrong');
    if (chosen !== correct) opts[correct].classList.add('correct');

    if (chosen === correct) {
        mcqSession.correct++;
        const correctEl = document.getElementById('mcq-correct');
        if (correctEl) correctEl.textContent = mcqSession.correct;
    } else {
        mcqSession.wrong++;
        const wrongEl = document.getElementById('mcq-wrong');
        if (wrongEl) wrongEl.textContent = mcqSession.wrong;
    }

    const feedbackEl = document.getElementById('mcq-feedback');
    if (feedbackEl) {
        feedbackEl.innerHTML =
            `<div style="padding:12px;border-radius:8px;font-size:0.875rem;background:${chosen === correct ? '#d1fae5' : '#fecaca'};color:${chosen === correct ? '#065f46' : '#991b1b'}">
            ${chosen === correct ? '✅ Correct!' : '❌ Wrong.'} ${exp}</div>`;
    }

    const nextBtnArea = document.getElementById('mcq-next-btn-area');
    if (nextBtnArea) nextBtnArea.style.display = 'flex';
}

async function handleMcqNext() {
    if (mcqConfig.current < mcqConfig.count) {
        await fetchNextMcq();
    } else {
        showMcqResults();
    }
}

function showMcqResults() {
    document.getElementById('mcq-test-container').style.display = 'none';
    document.getElementById('mcq-results-container').style.display = 'block';

    const score = Math.round((mcqSession.correct / mcqConfig.count) * 100);
    const grade = score >= 90 ? 'A+' : score >= 85 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : 'D';
    const icon = score >= 75 ? '🏆' : score >= 60 ? '📜' : '⚖️';

    document.getElementById('mcq-final-icon').textContent = icon;
    document.getElementById('mcq-final-grade').textContent = `Grade: ${grade}`;
    document.getElementById('mcq-final-score').textContent = `You scored ${score}/100`;
    document.getElementById('mcq-res-correct').textContent = mcqSession.correct;
    document.getElementById('mcq-res-acc').textContent = score + '%';
    document.getElementById('mcq-res-total').textContent = mcqConfig.count;

    // Save to Admin History
    const record = {
        name: 'Student',
        domain: mcqConfig.domain,
        type: 'Self Assessment',
        score: score,
        grade: grade,
        pct: score,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const history = JSON.parse(localStorage.getItem('mcq_scores') || '[]');
    history.push(record);
    localStorage.setItem('mcq_scores', JSON.stringify(history));
}

function resetMcq() {
    document.getElementById('mcq-setup-container').style.display = 'block';
    document.getElementById('mcq-test-container').style.display = 'none';
    document.getElementById('mcq-results-container').style.display = 'none';
}
