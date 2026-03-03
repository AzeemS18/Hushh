// ===================== CORE UI UTILITIES =====================

const APP_CONFIG = {
    title: 'PlacementPrep',
    subtitle: 'MCP-Powered Platform',
    user: {
        name: 'Rahul Singh',
        role: 'Admin',
        initials: 'RS'
    }
};

const PAGES = [
    { id: 'dashboard', name: 'Dashboard', url: 'index.html', icon: 'grid', section: 'Main' },
    { id: 'mcq', name: 'MCQ Engine', url: 'mcq.html', icon: 'help', section: 'Main', badge: '42' },
    { id: 'coding', name: 'Coding Engine', url: 'coding.html', icon: 'code', section: 'Main' },
    { id: 'knowledge', name: 'Domain Knowledge', url: 'knowledge.html', icon: 'book', section: 'Main' },
    { id: 'interview', name: 'Mock Interview', url: 'interview.html', icon: 'users', section: 'Main', badge: 'AI' },
    { id: 'placement-guide', name: 'Placement Guide', url: 'placement-guide.html', icon: 'message', section: 'Main', badge: 'Chat' },
    { id: 'resume-analysis', name: 'Resume Analysis', url: 'resume-analysis.html', icon: 'file-text', section: 'Main', badge: 'New' },
    { id: 'resume-creator', name: 'Resume Creator', url: 'resume-creator.html', icon: 'edit', section: 'Main' },
    { id: 'admin', name: 'Admin Panel', url: 'admin.html', icon: 'settings', section: 'Management' },
    { id: 'mcp', name: 'MCP Server', url: 'mcp.html', icon: 'monitor', section: 'Management' }
];

const ICONS = {
    grid: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>`,
    help: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>`,
    code: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>`,
    book: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>`,
    users: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>`,
    message: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>`,
    'file-text': `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h15.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" /></svg>`,
    edit: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>`,
    settings: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>`,
    monitor: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /></svg>`,
    notification: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>`,
    sun: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></svg>`,
    search: `<svg width="16" height="16" fill="none" stroke="var(--text-muted)" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>`
};

function initLayout(currentPageId) {
    const sidebarContainer = document.getElementById('sidebar-mount');
    const topbarContainer = document.getElementById('topbar-mount');

    if (sidebarContainer) {
        let sidebarHtml = `
            <aside class="sidebar">
                <div class="sidebar-header">
                    <div class="sidebar-logo">P</div>
                    <div class="sidebar-brand-text">
                        <div style="font-size:0.95rem;font-weight:700;color:var(--text-primary)">${APP_CONFIG.title}</div>
                        <div class="sidebar-brand-sub">${APP_CONFIG.subtitle}</div>
                    </div>
                </div>
                <nav class="sidebar-nav">
        `;

        let currentSection = '';
        PAGES.forEach(page => {
            if (page.section !== currentSection) {
                sidebarHtml += `<div class="sidebar-section-title">${page.section}</div>`;
                currentSection = page.section;
            }
            const activeClass = page.id === currentPageId ? 'active' : '';
            const badge = page.badge ? `<span class="sidebar-badge">${page.badge}</span>` : '';
            sidebarHtml += `
                <a href="${page.url}" class="sidebar-link ${activeClass}">
                    <span class="icon">${ICONS[page.icon]}</span>
                    ${page.name}
                    ${badge}
                </a>
            `;
        });

        sidebarHtml += `
                </nav>
                <div class="sidebar-footer">
                    <div class="user-card">
                        <div class="avatar" style="background:var(--primary-bg);color:var(--primary)">${APP_CONFIG.user.initials}</div>
                        <div class="user-info">
                            <div class="user-name">${APP_CONFIG.user.name}</div>
                            <div class="user-role">${APP_CONFIG.user.role}</div>
                        </div>
                    </div>
                </div>
            </aside>
        `;
        sidebarContainer.innerHTML = sidebarHtml;
    }

    if (topbarContainer) {
        const currentPage = PAGES.find(p => p.id === currentPageId);
        const title = currentPage ? currentPage.name : 'Dashboard';

        topbarContainer.innerHTML = `
            <header class="topbar">
                <div class="topbar-title">${title}</div>
                <div class="search-box">
                    ${ICONS.search}
                    <input type="text" placeholder="Search topics, questions..." />
                </div>
                <div class="topbar-actions">
                    <div class="icon-btn">
                        ${ICONS.notification}
                        <div class="notif-dot"></div>
                    </div>
                    <div class="icon-btn" onclick="toggleTheme()">
                        ${ICONS.sun}
                    </div>
                    <div class="avatar">${APP_CONFIG.user.initials}</div>
                </div>
            </header>
        `;
    }

    // Apply Saved Theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) document.documentElement.dataset.theme = savedTheme;

    // Inject Chat Assistant if mount point exists
    const chatMount = document.getElementById('chat-mount');
    if (chatMount && typeof toggleChat === 'function') {
        chatMount.innerHTML = `
            <!-- Floating button -->
            <button class="chat-fab" onclick="toggleChat()" id="chat-fab" title="AI Assistant">
                <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <div class="unread" id="chat-unread" style="display:none"></div>
            </button>

            <!-- Chat panel -->
            <div class="chat-panel" id="chat-panel">
                <div class="chat-header">
                    <div class="chat-avatar">AI</div>
                    <div class="chat-header-info">
                        <div class="chat-header-name">MCP Assistant</div>
                        <div class="chat-header-status">Online · Placement Prep</div>
                    </div>
                    <div class="chat-close" onclick="toggleChat()">
                        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </div>
                </div>

                <div class="chat-messages" id="chat-messages"></div>

                <div class="chat-chips" id="chat-chips">
                    <span class="chat-chip" onclick="sendChip(this)">Generate MCQ</span>
                    <span class="chat-chip" onclick="sendChip(this)">Coding Problem</span>
                    <span class="chat-chip" onclick="sendChip(this)">Explain Arrays</span>
                    <span class="chat-chip" onclick="sendChip(this)">System Design tip</span>
                    <span class="chat-chip" onclick="sendChip(this)">DSA revision</span>
                </div>

                <div class="chat-input-row">
                    <input class="chat-input" id="chat-input" placeholder="Ask anything..."
                        onkeydown="if(event.key==='Enter')sendMessage()" />
                    <button class="chat-send" onclick="sendMessage()">
                        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <line x1="22" y1="2" x2="11" y2="13" />
                            <polygon points="22 2 15 22 11 13 2 9 22 2" />
                        </svg>
                    </button>
                </div>
            </div>
        `;

        // Minor delay to show unread dot
        setTimeout(() => {
            const unread = document.getElementById('chat-unread');
            if (unread && !chatOpen) unread.style.display = 'block';
        }, 3000);
    }
}

function toggleTheme() {
    const newTheme = document.documentElement.dataset.theme === 'dark' ? '' : 'dark';
    document.documentElement.dataset.theme = newTheme;
    localStorage.setItem('theme', newTheme);
}

function ivAddMcpLog(tool, status) {
    const logs = document.getElementById('mcp-logs-container');
    if (!logs) return;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const log = document.createElement('div');
    log.style.color = '#89b4fa';
    log.textContent = `[${time}] → ${tool}()`;
    const result = document.createElement('div');
    result.style.color = '#cdd6f4';
    result.textContent = `[${time}] ← 200 OK (${status})`;
    logs.appendChild(log);
    logs.appendChild(result);
    logs.scrollTop = logs.scrollHeight;
}

// Auto-init theme on load without waiting for full DOM if possible
(function () {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) document.documentElement.dataset.theme = savedTheme;
})();
