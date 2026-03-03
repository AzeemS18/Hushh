// ===================== DASHBOARD LOGIC =====================

function initDashboard() {
    console.log("Dashboard initialized");
    loadDashboardStats();
    loadRecentActivity();
}

function loadDashboardStats() {
    // In a real app, these would come from an API or calculated from localStorage
    // For now, we use static data or simple calculations from mcq_scores
    const scores = JSON.parse(localStorage.getItem('mcq_scores') || '[]');

    if (scores.length > 0) {
        const totalSolved = scores.length * 10; // Assuming 10 per set
        const totalCorrect = scores.reduce((sum, s) => sum + s.score, 0);
        const avgAccuracy = Math.round((totalCorrect / (scores.length * 100)) * 100);

        // Update UI if elements exist
        const solvedEl = document.querySelector('.stat-card:nth-child(1) .stat-value');
        const accEl = document.querySelector('.stat-card:nth-child(2) .stat-value');

        if (solvedEl) solvedEl.textContent = 284 + totalSolved; // Adding to "base" stats
        if (accEl) accEl.textContent = avgAccuracy + '%';
    }
}

function loadRecentActivity() {
    const scores = JSON.parse(localStorage.getItem('mcq_scores') || '[]');
    const container = document.querySelector('#view-dashboard .card:nth-child(2) .card-body');
    if (!container || scores.length === 0) return;

    // Prepend real activity to the static list
    const latest = scores.slice(-3).reverse();
    latest.forEach(s => {
        const item = document.createElement('div');
        item.className = 'activity-item';
        item.innerHTML = `
            <div class="activity-dot dot-green"></div>
            <div class="activity-content">
                <div class="activity-text">Completed MCQ set on <strong>${s.domain}</strong> — ${s.score}/${s.total}</div>
                <div class="activity-time">${s.date} ${s.time}</div>
            </div>
        `;
        container.prepend(item);
    });
}
