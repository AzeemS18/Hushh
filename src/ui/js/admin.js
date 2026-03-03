// ===================== ADMIN SCORE DISPLAY =====================
function adminLoadScores() {
    const scores = JSON.parse(localStorage.getItem('mcq_scores') || '[]');
    const tbody = document.getElementById('admin-scores-body');
    const stats = document.getElementById('admin-score-stats');

    if (!tbody) return;

    if (!scores.length) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:40px">No test results yet. Complete a test in the MCQ Engine.</td></tr>';
        if (stats) stats.innerHTML = '<span style="color:var(--text-muted)">No data yet</span>';
        return;
    }

    const avg = Math.round(scores.reduce((s, r) => s + r.score, 0) / scores.length);
    const top = Math.max(...scores.map(r => r.score));
    const gradeCount = {};
    scores.forEach(r => { gradeCount[r.grade] = (gradeCount[r.grade] || 0) + 1; });

    if (stats) {
        stats.innerHTML = [
            `<span>📋 <strong>${scores.length}</strong> Tests</span>`,
            `<span>⭐ Avg: <strong>${avg}/100</strong></span>`,
            `<span>🏆 Best: <strong>${top}/100</strong></span>`,
            ...Object.entries(gradeCount).map(([g, c]) =>
                `<span class="badge badge-${g === 'A+' || g === 'A' ? 'success' : g === 'B' ? 'primary' : g === 'C' ? 'warning' : 'danger'}">${g}: ${c}</span>`)
        ].join('');
    }

    tbody.innerHTML = [...scores].reverse().map((r, i) => {
        const pct = r.pct || Math.round((r.score / 100) * 100);
        const gc = r.grade === 'A+' || r.grade === 'A' ? 'var(--success)' : r.grade === 'B' ? 'var(--primary)' : r.grade === 'C' ? 'var(--warning)' : 'var(--danger)';
        return `<tr>
            <td style="color:var(--text-muted)">${scores.length - i}</td>
            <td style="font-weight:500">${r.name}</td>
            <td style="font-size:0.8rem;color:var(--primary)">${r.domain}</td>
            <td><span class="badge badge-${r.type.includes('IT') ? 'primary' : 'gray'}">${r.type}</span></td>
            <td>
                <div style="font-weight:700">${r.score}/100</div>
                <div class="progress" style="width:80px;margin-top:4px"><div class="progress-bar" style="width:${pct}%"></div></div>
            </td>
            <td><span style="font-weight:700;color:${gc}">${r.grade}</span></td>
            <td style="font-size:0.8rem;color:var(--text-muted)">${r.date} ${r.time || ''}</td>
        </tr>`;
    }).join('');
}

function adminClearScores() {
    if (!confirm('Clear all test results? This cannot be undone.')) return;
    localStorage.removeItem('mcq_scores');
    adminLoadScores();
}

// Auto load if on admin page
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('admin-scores-body')) {
        adminLoadScores();
    }
});
