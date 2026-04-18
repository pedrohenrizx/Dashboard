// CustomerFlow Analytics - Shared App JavaScript v2.0 (25 Melhorias)
const CF = (() => {
  // Firebase Config (unused here, in login.html)
  let currentUser = null;

  // ========================
  // MELHORIA 24 – Loading Bar (global API indicator)
  // ========================
  const loadingBar = (() => {
    let bar = null;
    const get = () => {
      if (!bar) {
        bar = document.createElement('div');
        bar.className = 'loading-bar';
        document.body.prepend(bar);
      }
      return bar;
    };
    return {
      start: () => { const b = get(); b.classList.remove('done'); b.classList.add('active'); },
      done: () => {
        const b = get();
        b.classList.remove('active');
        b.classList.add('done');
        setTimeout(() => { b.classList.remove('done'); b.style.width = ''; }, 700);
      }
    };
  })();

  // ========================
  // API Helper (with loading bar)
  // ========================
  const api = async (method, path, body = null) => {
    const opts = { method, headers: { 'Content-Type': 'application/json' }, credentials: 'include' };
    if (body) opts.body = JSON.stringify(body);
    loadingBar.start();
    try {
      const res = await fetch(path, opts);
      const data = await res.json().catch(() => ({}));
      loadingBar.done();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      return data;
    } catch (err) { loadingBar.done(); throw err; }
  };

  // ========================
  // Theme
  // ========================
  const theme = {
    get: () => localStorage.getItem('cf_theme') || 'light',
    set: (t) => {
      localStorage.setItem('cf_theme', t);
      document.documentElement.setAttribute('data-theme', t);
    },
    toggle: () => {
      const next = theme.get() === 'dark' ? 'light' : 'dark';
      theme.set(next);
      return next;
    },
    init: () => theme.set(theme.get())
  };

  // ========================
  // Toast
  // ========================
  const toast = (msg, type = 'info', duration = 4000) => {
    const container = document.getElementById('toast-container') || (() => {
      const el = document.createElement('div');
      el.id = 'toast-container';
      el.className = 'toast-container';
      document.body.appendChild(el);
      return el;
    })();
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.innerHTML = `<span>${icons[type] || '🔔'}</span><span style="font-size:13px;font-weight:500;">${msg}</span>`;
    container.appendChild(t);
    setTimeout(() => {
      t.style.opacity = '0'; t.style.transform = 'translateX(100%)'; t.style.transition = '0.3s';
      setTimeout(() => t.remove(), 300);
    }, duration);
  };

  // ========================
  // Modal
  // ========================
  const modal = {
    open: (id) => {
      const el = document.getElementById(id);
      if (el) { el.classList.add('show'); document.body.style.overflow = 'hidden'; }
    },
    close: (id) => {
      const el = document.getElementById(id);
      if (el) { el.classList.remove('show'); document.body.style.overflow = ''; }
    }
  };

  // ========================
  // Sidebar
  // ========================
  const sidebar = {
    init: () => {
      const sb = document.getElementById('sidebar');
      const overlay = document.getElementById('sidebar-overlay');
      const menuBtn = document.getElementById('menu-btn');
      if (!sb) return;

      menuBtn?.addEventListener('click', () => {
        sb.classList.toggle('open');
        overlay?.classList.toggle('show');
      });

      overlay?.addEventListener('click', () => {
        sb.classList.remove('open');
        overlay?.classList.remove('show');
      });

      // Set active nav item
      const path = window.location.pathname;
      document.querySelectorAll('.nav-item').forEach(item => {
        const href = item.getAttribute('href') || '';
        if (href && path.includes(href.replace('/', ''))) item.classList.add('active');
      });

      // MELHORIA 5 – Sidebar collapse toggle
      const collapseBtn = document.getElementById('sidebar-collapse-btn');
      if (collapseBtn) {
        const saved = localStorage.getItem('cf_sidebar_collapsed') === 'true';
        if (saved) {
          sb.classList.add('collapsed');
          document.querySelector('.main-content')?.classList.add('sidebar-collapsed');
        }
        collapseBtn.addEventListener('click', () => {
          const isCollapsed = sb.classList.toggle('collapsed');
          localStorage.setItem('cf_sidebar_collapsed', isCollapsed);
          collapseBtn.innerHTML = isCollapsed
            ? `<svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>`
            : `<svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>`;
        });
      }
    }
  };

  // ========================
  // Auth
  // ========================
  const auth = {
    checkSession: async () => {
      try {
        const user = await api('GET', '/api/auth/me');
        currentUser = user;
        return user;
      } catch { return null; }
    },
    requireAuth: async () => {
      const user = await auth.checkSession();
      if (!user) { window.location.href = '/login'; return null; }
      return user;
    },
    updateUserUI: (user) => {
      if (!user) return;
      document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = user.name || 'Usuário');
      document.querySelectorAll('[data-user-avatar]').forEach(el => {
        if (user.photo_url) {
          el.innerHTML = `<img src="${user.photo_url}" alt="${user.name}">`;
        } else {
          el.textContent = (user.name || 'U').charAt(0).toUpperCase();
        }
      });
      document.querySelectorAll('[data-user-plan]').forEach(el => {
        el.textContent = user.plan === 'pro' ? '⭐ Pro' : 'Gratuito';
        el.className = `plan-badge ${user.plan}`;
      });
    }
  };

  // ========================
  // Format Helpers
  // ========================
  const fmt = {
    currency: (v) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0),
    number: (v) => new Intl.NumberFormat('pt-BR').format(v || 0),
    percent: (v) => `${v || 0}%`,
    date: (v) => v ? new Date(v).toLocaleDateString('pt-BR') : '—',
    dateTime: (v) => v ? new Date(v).toLocaleString('pt-BR') : '—',
    relative: (v) => {
      if (!v) return '—';
      const diff = Date.now() - new Date(v).getTime();
      const days = Math.floor(diff / 86400000);
      if (days === 0) return 'Hoje';
      if (days === 1) return 'Ontem';
      if (days < 30) return `${days} dias atrás`;
      if (days < 365) return `${Math.floor(days / 30)} meses atrás`;
      return `${Math.floor(days / 365)} anos atrás`;
    }
  };

  // ========================
  // Chart Colors
  // ========================
  const chartColors = {
    primary: '#6366f1', secondary: '#0ea5e9', success: '#10b981',
    warning: '#f59e0b', danger: '#ef4444', purple: '#a855f7',
    palette: ['#6366f1','#0ea5e9','#10b981','#f59e0b','#ef4444','#a855f7','#f97316','#06b6d4']
  };

  const segmentLabel = { new: 'Novo', recurring: 'Recorrente', inactive: 'Inativo', vip: 'VIP' };
  const channelLabel = { website: 'Website', social_media: 'Redes Sociais', store: 'Loja Física', referral: 'Indicação', email: 'E-mail' };

  // ========================
  // MELHORIA 7 – Animated Counters
  // ========================
  const animateCounter = (el, target, duration = 1000, prefix = '', suffix = '') => {
    const isFloat = target % 1 !== 0;
    const startTime = performance.now();
    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = target * ease;
      el.textContent = prefix + (isFloat ? current.toFixed(1) : Math.floor(current).toLocaleString('pt-BR')) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // ========================
  // MELHORIA 8 – Custom Confirm
  // ========================
  const confirm = (title, msg, opts = {}) => new Promise((resolve) => {
    const { icon = '⚠️', danger = false, okText = 'Confirmar' } = opts;
    let overlay = document.getElementById('cf-confirm-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'cf-confirm-overlay';
      overlay.className = 'confirm-overlay';
      document.body.appendChild(overlay);
    }
    overlay.innerHTML = `
      <div class="confirm-box">
        <div class="confirm-icon">${icon}</div>
        <div class="confirm-title">${title}</div>
        <div class="confirm-msg">${msg}</div>
        <div class="confirm-actions">
          <button id="cf-cancel" class="btn btn-secondary">Cancelar</button>
          <button id="cf-ok" class="btn ${danger ? 'btn-danger' : 'btn-primary'}">${okText}</button>
        </div>
      </div>
    `;
    overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
    const cleanup = (res) => { overlay.classList.remove('show'); document.body.style.overflow = ''; resolve(res); };
    document.getElementById('cf-cancel').onclick = () => cleanup(false);
    document.getElementById('cf-ok').onclick = () => cleanup(true);
  });

  // ========================
  // MELHORIA 9 – Ctrl+K Spotlight
  // ========================
  const spotlight = (() => {
    const pages = [
      { icon: '📊', label: 'Painel', href: '/dashboard', keys: 'painel dashboard inicio' },
      { icon: '👥', label: 'Clientes', href: '/customers', keys: 'clientes contatos cadastro' },
      { icon: '📈', label: 'Analytics', href: '/analytics', keys: 'analytics analise graficos dados' },
      { icon: '⭐', label: 'Satisfação NPS', href: '/nps', keys: 'nps satisfacao avaliacao feedback' },
      { icon: '📋', label: 'Relatórios', href: '/reports', keys: 'relatorios exportar pdf csv' },
      { icon: '💬', label: 'Colaboração', href: '/team', keys: 'equipe team notas colaboracao' },
      { icon: '🏆', label: 'Gamificação', href: '/gamification', keys: 'gamificacao conquistas pontos nivel' },
      { icon: '⚙️', label: 'Configurações', href: '/settings', keys: 'configuracoes settings perfil conta' },
      { icon: '💎', label: 'Planos e Preços', href: '/pricing', keys: 'planos precos upgrade pro' },
    ];
    let overlay = null, selectedIndex = 0, filtered = [...pages];

    const render = () => {
      const c = document.getElementById('cf-spotlight-results');
      if (!c) return;
      c.innerHTML = filtered.length === 0
        ? '<div style="padding:24px;text-align:center;color:var(--text-muted);font-size:13px;">Nenhum resultado</div>'
        : filtered.map((p, i) => `
          <a href="${p.href}" class="spotlight-item ${i === selectedIndex ? 'selected' : ''}">
            <span class="spotlight-item-icon">${p.icon}</span>
            <span style="font-size:14px;font-weight:500;">${p.label}</span>
            <span class="spotlight-kbd">↵</span>
          </a>`).join('');
    };

    const open = () => {
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'spotlight-overlay';
        overlay.innerHTML = `
          <div class="spotlight-box">
            <div class="spotlight-input">
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" style="color:var(--text-muted);flex-shrink:0;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              <input id="cf-spotlight-input" placeholder="Buscar página ou ação..." autocomplete="off">
              <span class="spotlight-kbd">ESC</span>
            </div>
            <div class="spotlight-results" id="cf-spotlight-results"></div>
          </div>`;
        document.body.appendChild(overlay);
        overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
        document.getElementById('cf-spotlight-input').addEventListener('input', e => {
          const q = e.target.value.toLowerCase();
          filtered = q ? pages.filter(p => p.label.toLowerCase().includes(q) || p.keys.includes(q)) : [...pages];
          selectedIndex = 0; render();
        });
        document.getElementById('cf-spotlight-input').addEventListener('keydown', e => {
          if (e.key === 'ArrowDown') { selectedIndex = Math.min(selectedIndex + 1, filtered.length - 1); render(); e.preventDefault(); }
          if (e.key === 'ArrowUp') { selectedIndex = Math.max(selectedIndex - 1, 0); render(); e.preventDefault(); }
          if (e.key === 'Enter' && filtered[selectedIndex]) window.location.href = filtered[selectedIndex].href;
          if (e.key === 'Escape') close();
        });
      }
      filtered = [...pages]; selectedIndex = 0;
      overlay.classList.add('show');
      document.body.style.overflow = 'hidden';
      render();
      setTimeout(() => document.getElementById('cf-spotlight-input')?.focus(), 50);
    };

    const close = () => {
      overlay?.classList.remove('show');
      document.body.style.overflow = '';
      const inp = document.getElementById('cf-spotlight-input');
      if (inp) inp.value = '';
    };

    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); open(); }
    });
    return { open, close };
  })();

  // ========================
  // MELHORIA 4 – Scroll To Top
  // ========================
  const scrollTop = {
    init: () => {
      const btn = document.createElement('button');
      btn.className = 'scroll-top-btn';
      btn.title = 'Voltar ao topo (Ctrl+↑)';
      btn.innerHTML = `<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>`;
      btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
      document.body.appendChild(btn);
      window.addEventListener('scroll', () => btn.classList.toggle('visible', window.scrollY > 280));
      document.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'ArrowUp') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      });
    }
  };

  // ========================
  // MELHORIA 18 – Offline Detection
  // ========================
  const offlineDetection = {
    init: () => {
      const banner = document.createElement('div');
      banner.className = 'offline-banner';
      banner.innerHTML = '📡 Sem conexão com a internet. Verifique sua rede.';
      document.body.prepend(banner);
      window.addEventListener('offline', () => banner.classList.add('show'));
      window.addEventListener('online', () => banner.classList.remove('show'));
    }
  };

  // ========================
  // MELHORIA 19 – Session Warning
  // ========================
  const sessionWarning = {
    init: () => {
      if (!localStorage.getItem('cf_login_time')) {
        localStorage.setItem('cf_login_time', Date.now());
        return;
      }
      const elapsed = Date.now() - parseInt(localStorage.getItem('cf_login_time'));
      const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
      const remaining = SESSION_MS - elapsed;
      if (remaining <= 5 * 60 * 1000 && remaining > 0) {
        setTimeout(() => {
          const banner = document.createElement('div');
          banner.className = 'session-banner show';
          banner.innerHTML = `⏰ Sessão expirando em breve. <button onclick="CF.sessionWarning.renew()" style="background:white;color:#d97706;border:none;padding:4px 12px;border-radius:6px;font-weight:700;cursor:pointer;margin-left:6px;">Renovar</button>`;
          document.body.appendChild(banner);
        }, Math.max(remaining - 5 * 60 * 1000, 0));
      }
    },
    renew: async () => {
      try {
        await api('GET', '/api/auth/me');
        localStorage.setItem('cf_login_time', Date.now());
        document.querySelector('.session-banner')?.remove();
        toast('Sessão renovada!', 'success');
      } catch { window.location.href = '/login'; }
    }
  };

  // ========================
  // MELHORIA 11 – Avatar Color
  // ========================
  const avatarColor = (name) => {
    const palette = [
      ['#6366f1','#4f46e5'], ['#0ea5e9','#0284c7'], ['#10b981','#059669'],
      ['#f59e0b','#d97706'], ['#ef4444','#dc2626'], ['#a855f7','#9333ea'],
      ['#f97316','#ea580c'], ['#06b6d4','#0891b2'], ['#84cc16','#65a30d'], ['#ec4899','#db2777']
    ];
    let hash = 0;
    for (const c of (name || '?')) hash = c.charCodeAt(0) + ((hash << 5) - hash);
    const [c1, c2] = palette[Math.abs(hash) % palette.length];
    return `linear-gradient(135deg, ${c1}, ${c2})`;
  };

  // ========================
  // MELHORIA 2 – Greeting
  // ========================
  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Bom dia';
    if (h < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  return {
    api, theme, toast, modal, sidebar, auth, fmt,
    chartColors, segmentLabel, channelLabel,
    loadingBar, animateCounter, confirm, spotlight,
    scrollTop, offlineDetection, sessionWarning, avatarColor, greeting
  };
})();
