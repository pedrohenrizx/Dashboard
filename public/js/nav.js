// Shared navigation component v2.0 – 25 Melhorias
function buildNav(pageTitle) {
  const navItems = [
    { href: '/dashboard', label: 'Painel', icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>` },
    { href: '/customers', label: 'Clientes', icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>` },
    { href: '/analytics', label: 'Analytics', icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>` },
    { href: '/nps', label: 'NPS', icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>` },
    { href: '/reports', label: 'Relatórios', icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>` },
    { href: '/team', label: 'Equipe', icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>` },
    { href: '/gamification', label: 'Conquistas', icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>` },
    { href: '/settings', label: 'Config.', icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>` },
  ];

  const path = window.location.pathname;

  const navHTML = navItems.map(item => {
    const isActive = path === item.href || (item.href !== '/' && path.startsWith(item.href));
    return `<a href="${item.href}" class="nav-item ${isActive ? 'active' : ''}" data-tooltip="${item.label}">${item.icon}</svg><span>${item.label}</span></a>`;
  }).join('');

  // MELHORIA 1 – Bottom nav (mobile) – top 5 pages
  const bottomNavItems = navItems.slice(0, 5);
  const bottomNavHTML = bottomNavItems.map(item => {
    const isActive = path === item.href || (item.href !== '/' && path.startsWith(item.href));
    return `<a href="${item.href}" class="bottom-nav-item ${isActive ? 'active' : ''}">${item.icon}</svg><span>${item.label}</span></a>`;
  }).join('');

  document.getElementById('app').innerHTML = `
    <div class="sidebar-overlay" id="sidebar-overlay"></div>
    <aside class="sidebar" id="sidebar" style="position:relative;">
      <!-- MELHORIA 5 – Collapse button -->
      <button id="sidebar-collapse-btn" class="sidebar-collapse-btn" title="Minimizar sidebar">
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
      </button>

      <div class="sidebar-logo">
        <div class="logo-icon">CF</div>
        <div class="logo-text">CustomerFlow</div>
      </div>
      <nav class="sidebar-nav">
        <div class="nav-section-title">Principal</div>
        ${navItems.slice(0,4).map(item => {
          const isActive = path === item.href || (item.href !== '/' && path.startsWith(item.href));
          return `<a href="${item.href}" class="nav-item ${isActive ? 'active' : ''}" data-tooltip="${item.label}">${item.icon}</svg><span>${item.label}</span></a>`;
        }).join('')}
        <div class="nav-section-title">Gestão</div>
        ${navItems.slice(4).map(item => {
          const isActive = path === item.href || (item.href !== '/' && path.startsWith(item.href));
          return `<a href="${item.href}" class="nav-item ${isActive ? 'active' : ''}" data-tooltip="${item.label}">${item.icon}</svg><span>${item.label}</span></a>`;
        }).join('')}
      </nav>
      <div class="sidebar-user">
        <div class="user-avatar" data-user-avatar>U</div>
        <div class="user-info">
          <div class="user-name" data-user-name>Carregando...</div>
          <span class="plan-badge free" data-user-plan>Gratuito</span>
        </div>
        <a href="/pricing" title="Upgrade Pro" style="color:var(--text-muted);flex-shrink:0;text-decoration:none;">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
        </a>
      </div>
    </aside>

    <div class="main-content">
      <header class="topbar">
        <button class="menu-btn" id="menu-btn">
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
        </button>
        <h1 class="topbar-title">${pageTitle}</h1>
        <div class="topbar-actions">
          <!-- MELHORIA 3 – Live Clock -->
          <div id="topbar-clock" style="font-size:13px;font-weight:600;color:var(--text-secondary);min-width:48px;text-align:center;display:none;"></div>

          <!-- MELHORIA 9 – Spotlight shortcut hint -->
          <button class="icon-btn" onclick="CF.spotlight.open()" title="Busca rápida (Ctrl+K)" style="display:none;" id="spotlight-btn">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          </button>

          <button class="icon-btn" id="theme-toggle-btn" title="Alternar tema (Claro/Escuro)">
            <svg id="theme-icon-sun" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" style="display:none"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
            <svg id="theme-icon-moon" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>
          </button>

          <!-- MELHORIA 17 – Notification bell opens drawer -->
          <button class="icon-btn" id="notif-btn" title="Notificações">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
            <span class="notif-dot" id="notif-dot" style="display:none"></span>
          </button>
        </div>
      </header>

      <main class="page-content" id="page-main"></main>
    </div>

    <!-- MELHORIA 1 – Mobile Bottom Navigation -->
    <nav class="bottom-nav">
      ${bottomNavHTML}
    </nav>

    <!-- MELHORIA 17 – Notification Drawer -->
    <div class="notif-drawer" id="notif-drawer">
      <div class="notif-drawer-header">
        <span style="font-weight:700;font-size:16px;">🔔 Notificações</span>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-secondary btn-sm" onclick="markAllNotifRead()">Lidas</button>
          <button class="icon-btn btn-sm" onclick="closeNotifDrawer()" style="border:none;">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
      </div>
      <div class="notif-drawer-body" id="notif-drawer-body">
        <div style="padding:32px;text-align:center;color:var(--text-muted);font-size:13px;">Carregando...</div>
      </div>
    </div>

    <div id="toast-container" class="toast-container"></div>
  `;

  // ── Init Theme ──
  CF.theme.init();
  const sunIcon = document.getElementById('theme-icon-sun');
  const moonIcon = document.getElementById('theme-icon-moon');
  const syncThemeIcon = () => {
    const isDark = CF.theme.get() === 'dark';
    sunIcon.style.display = isDark ? 'block' : 'none';
    moonIcon.style.display = isDark ? 'none' : 'block';
  };
  syncThemeIcon();
  document.getElementById('theme-toggle-btn').addEventListener('click', () => {
    CF.theme.toggle(); syncThemeIcon();
  });

  // ── Sidebar ──
  CF.sidebar.init();

  // ── Spotlight button (shown on wider screens) ──
  const spotBtn = document.getElementById('spotlight-btn');
  if (window.innerWidth >= 768) spotBtn.style.display = 'flex';
  window.addEventListener('resize', () => { spotBtn.style.display = window.innerWidth >= 768 ? 'flex' : 'none'; });

  // ── MELHORIA 3 – Live Clock ──
  const clockEl = document.getElementById('topbar-clock');
  if (clockEl) {
    if (window.innerWidth >= 640) clockEl.style.display = 'block';
    const updateClock = () => {
      const now = new Date();
      clockEl.textContent = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    };
    updateClock();
    setInterval(updateClock, 1000);
    window.addEventListener('resize', () => { clockEl.style.display = window.innerWidth >= 640 ? 'block' : 'none'; });
  }

  // ── MELHORIA 17 – Notification drawer ──
  window.closeNotifDrawer = () => document.getElementById('notif-drawer').classList.remove('open');

  window.markAllNotifRead = async () => {
    try {
      const notifs = await CF.api('GET', '/api/notifications');
      await Promise.all(notifs.filter(n => !n.read).map(n => CF.api('PUT', `/api/notifications/${n.id}/read`)));
      loadNotifDrawer();
      document.getElementById('notif-dot').style.display = 'none';
      CF.toast('Todas marcadas como lidas', 'success');
    } catch {}
  };

  const loadNotifDrawer = async () => {
    try {
      const notifs = await CF.api('GET', '/api/notifications');
      const unread = notifs.filter(n => !n.read).length;
      document.getElementById('notif-dot').style.display = unread > 0 ? 'block' : 'none';

      const typeIcon = { success: '✅', warning: '⚠️', error: '❌', info: 'ℹ️' };
      const body = document.getElementById('notif-drawer-body');
      if (!notifs.length) {
        body.innerHTML = `<div class="empty-state" style="padding:40px 0;"><div class="icon" style="font-size:40px;">🔔</div><h3 style="font-size:14px;">Sem notificações</h3></div>`;
        return;
      }
      body.innerHTML = notifs.map(n => `
        <div style="display:flex;align-items:flex-start;gap:10px;padding:12px;background:${!n.read ? 'rgba(99,102,241,0.05)' : 'transparent'};border-radius:10px;border:1px solid ${!n.read ? 'rgba(99,102,241,0.15)' : 'transparent'};margin-bottom:6px;">
          <span style="font-size:18px;flex-shrink:0;">${typeIcon[n.type] || 'ℹ️'}</span>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:600;font-size:13px;${!n.read ? 'color:var(--primary);' : ''}">${n.title}</div>
            <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">${n.message || ''}</div>
            <div style="font-size:10px;color:var(--text-muted);margin-top:4px;">${CF.fmt.relative(n.created_at)}</div>
          </div>
        </div>
      `).join('');
    } catch {}
  };

  document.getElementById('notif-btn').addEventListener('click', () => {
    const drawer = document.getElementById('notif-drawer');
    drawer.classList.toggle('open');
    if (drawer.classList.contains('open')) loadNotifDrawer();
  });

  // Close drawer on outside click
  document.addEventListener('click', e => {
    const drawer = document.getElementById('notif-drawer');
    const btn = document.getElementById('notif-btn');
    if (drawer?.classList.contains('open') && !drawer.contains(e.target) && !btn?.contains(e.target)) {
      drawer.classList.remove('open');
    }
  });

  // ── Load user ──
  CF.auth.checkSession().then(user => {
    if (!user) { window.location.href = '/login'; return; }
    CF.auth.updateUserUI(user);
    window._currentUser = user;
    localStorage.setItem('cf_login_time', localStorage.getItem('cf_login_time') || Date.now());
  });

  // ── Global improvements init ──
  CF.scrollTop.init();
  CF.offlineDetection.init();
  CF.sessionWarning.init();

  // Load notifications count
  loadNotifDrawer();
}
