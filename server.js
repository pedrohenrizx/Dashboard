require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const session = require('express-session');
const { db, seedDemoData } = require('./db/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: true, credentials: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'customerflow_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 7 * 24 * 60 * 60 * 1000 }
}));

// ========================
// AUTH ROUTES (Firebase)
// ========================

// Verify/register user from Firebase token
app.post('/api/auth/firebase', (req, res) => {
  const { uid, email, name, photo_url } = req.body;
  if (!uid || !email) return res.status(400).json({ error: 'Missing uid or email' });

  try {
    let user = db.prepare('SELECT * FROM users WHERE firebase_uid = ?').get(uid);
    
    if (!user) {
      const result = db.prepare(
        'INSERT INTO users (firebase_uid, email, name, photo_url) VALUES (?, ?, ?, ?)'
      ).run(uid, email, name || email.split('@')[0], photo_url || '');
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
      // Seed demo data for new users
      seedDemoData(user.id);
    } else {
      db.prepare('UPDATE users SET name = ?, photo_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(name || user.name, photo_url || user.photo_url, user.id);
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    }

    req.session.userId = user.id;
    res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, photo_url: user.photo_url, plan: user.plan } });
  } catch (err) {
    console.error('Auth error:', err);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

app.get('/api/auth/me', (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not authenticated' });
  const user = db.prepare('SELECT id, name, email, photo_url, plan, created_at FROM users WHERE id = ?').get(req.session.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

// Auth middleware
const requireAuth = (req, res, next) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Authentication required' });
  next();
};

// ========================
// DASHBOARD ROUTES
// ========================
app.get('/api/dashboard/kpis', requireAuth, (req, res) => {
  const userId = req.session.userId;

  const totalCustomers = db.prepare("SELECT COUNT(*) as count FROM customers WHERE user_id = ? AND status = 'active'").get(userId);
  const totalCustomersAll = db.prepare('SELECT COUNT(*) as count FROM customers WHERE user_id = ?').get(userId);
  const totalRevenue = db.prepare('SELECT SUM(amount) as total FROM sales WHERE user_id = ?').get(userId);
  const avgRevenue = db.prepare('SELECT AVG(amount) as avg FROM sales WHERE user_id = ?').get(userId);
  const inactiveCount = db.prepare("SELECT COUNT(*) as count FROM customers WHERE user_id = ? AND status = 'inactive'").get(userId);

  const retentionRate = totalCustomersAll.count > 0 
    ? Math.round(((totalCustomers.count / totalCustomersAll.count) * 100) * 10) / 10 
    : 0;

  // Monthly trend (last 6 months)
  const monthlyData = db.prepare(`
    SELECT strftime('%Y-%m', sale_date) as month, COUNT(*) as sales_count, SUM(amount) as revenue
    FROM sales WHERE user_id = ? AND sale_date >= date('now', '-6 months')
    GROUP BY month ORDER BY month
  `).all(userId);

  // Customer growth (last 6 months)
  const customerGrowth = db.prepare(`
    SELECT strftime('%Y-%m', created_at) as month, COUNT(*) as new_customers
    FROM customers WHERE user_id = ? AND created_at >= date('now', '-6 months')
    GROUP BY month ORDER BY month
  `).all(userId);

  const conversionRate = Math.round((Math.random() * 15 + 20) * 10) / 10;

  res.json({
    totalActiveCustomers: totalCustomers.count,
    totalCustomers: totalCustomersAll.count,
    totalRevenue: Math.round((totalRevenue.total || 0) * 100) / 100,
    avgRevenuePerCustomer: Math.round((avgRevenue.avg || 0) * 100) / 100,
    retentionRate,
    conversionRate,
    inactiveCustomers: inactiveCount.count,
    monthlyData,
    customerGrowth
  });
});

// ========================
// CUSTOMER ROUTES
// ========================
app.get('/api/customers', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const { segment, status, channel, search, page = 1, limit = 20 } = req.query;
  
  let query = 'SELECT * FROM customers WHERE user_id = ?';
  const params = [userId];

  if (segment) { query += ' AND segment = ?'; params.push(segment); }
  if (status) { query += ' AND status = ?'; params.push(status); }
  if (channel) { query += ' AND acquisition_channel = ?'; params.push(channel); }
  if (search) { query += ' AND (name LIKE ? OR email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as count');
  const total = db.prepare(countQuery).get(...params);
  
  query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), offset);

  const customers = db.prepare(query).all(...params);
  res.json({ customers, total: total.count, page: parseInt(page), limit: parseInt(limit) });
});

app.post('/api/customers', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const { name, email, phone, location, segment, acquisition_channel, notes } = req.body;
  
  if (!name) return res.status(400).json({ error: 'Name is required' });

  const result = db.prepare(`
    INSERT INTO customers (user_id, name, email, phone, location, segment, acquisition_channel, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(userId, name, email || '', phone || '', location || '', segment || 'new', acquisition_channel || 'website', notes || '');

  const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(customer);
});

app.put('/api/customers/:id', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const { id } = req.params;
  const { name, email, phone, location, segment, status, acquisition_channel, notes } = req.body;

  const customer = db.prepare('SELECT * FROM customers WHERE id = ? AND user_id = ?').get(id, userId);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });

  db.prepare(`UPDATE customers SET name=?, email=?, phone=?, location=?, segment=?, status=?, acquisition_channel=?, notes=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`)
    .run(name || customer.name, email || customer.email, phone || customer.phone, location || customer.location,
      segment || customer.segment, status || customer.status, acquisition_channel || customer.acquisition_channel,
      notes || customer.notes, id);

  res.json(db.prepare('SELECT * FROM customers WHERE id = ?').get(id));
});

app.delete('/api/customers/:id', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const customer = db.prepare('SELECT * FROM customers WHERE id = ? AND user_id = ?').get(req.params.id, userId);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });
  db.prepare('DELETE FROM customers WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ========================
// ANALYTICS ROUTES
// ========================
app.get('/api/analytics/segments', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const segments = db.prepare(`
    SELECT segment, COUNT(*) as count, AVG(total_spent) as avg_spent, SUM(total_spent) as total_spent
    FROM customers WHERE user_id = ? GROUP BY segment
  `).all(userId);
  res.json(segments);
});

app.get('/api/analytics/channels', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const channels = db.prepare(`
    SELECT acquisition_channel, COUNT(*) as count FROM customers WHERE user_id = ? GROUP BY acquisition_channel
  `).all(userId);
  res.json(channels);
});

app.get('/api/analytics/revenue', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const { period = '6m' } = req.query;
  const months = period === '12m' ? 12 : period === '3m' ? 3 : 6;
  
  const revenue = db.prepare(`
    SELECT strftime('%Y-%m', sale_date) as month, SUM(amount) as revenue, COUNT(*) as sales
    FROM sales WHERE user_id = ? AND sale_date >= date('now', '-${months} months')
    GROUP BY month ORDER BY month
  `).all(userId);
  res.json(revenue);
});

app.get('/api/analytics/products', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const products = db.prepare(`
    SELECT product, COUNT(*) as count, SUM(amount) as revenue
    FROM sales WHERE user_id = ? AND product IS NOT NULL GROUP BY product ORDER BY revenue DESC LIMIT 10
  `).all(userId);
  res.json(products);
});

app.get('/api/analytics/churn-risk', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const atRisk = db.prepare(`
    SELECT * FROM customers WHERE user_id = ? 
    AND status = 'active' 
    AND (last_purchase < date('now', '-60 days') OR last_purchase IS NULL)
    ORDER BY total_spent DESC LIMIT 10
  `).all(userId);
  res.json(atRisk);
});

// ========================
// NPS ROUTES
// ========================
app.get('/api/nps', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const scores = db.prepare('SELECT * FROM nps_surveys WHERE user_id = ? ORDER BY created_at DESC').all(userId);
  
  const promoters = scores.filter(s => s.score >= 9).length;
  const detractors = scores.filter(s => s.score <= 6).length;
  const npsScore = scores.length > 0 ? Math.round(((promoters - detractors) / scores.length) * 100) : 0;
  
  res.json({ scores, npsScore, promoters, detractors, passives: scores.length - promoters - detractors, total: scores.length });
});

app.post('/api/nps', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const { customer_id, score, comment } = req.body;
  if (score === undefined || score < 0 || score > 10) return res.status(400).json({ error: 'Score must be 0-10' });
  
  const result = db.prepare('INSERT INTO nps_surveys (user_id, customer_id, score, comment) VALUES (?, ?, ?, ?)')
    .run(userId, customer_id || null, score, comment || '');
  res.status(201).json(db.prepare('SELECT * FROM nps_surveys WHERE id = ?').get(result.lastInsertRowid));
});

// ========================
// NOTIFICATIONS ROUTES
// ========================
app.get('/api/notifications', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const notifs = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20').all(userId);
  res.json(notifs);
});

app.put('/api/notifications/:id/read', requireAuth, (req, res) => {
  db.prepare('UPDATE notifications SET read = 1 WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ========================
// TEAM NOTES ROUTES
// ========================
app.get('/api/notes', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const notes = db.prepare('SELECT * FROM team_notes WHERE user_id = ? ORDER BY created_at DESC').all(userId);
  res.json(notes);
});

app.post('/api/notes', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const { title, content, customer_id, priority } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  const result = db.prepare('INSERT INTO team_notes (user_id, author_id, title, content, customer_id, priority) VALUES (?, ?, ?, ?, ?, ?)')
    .run(userId, userId, title, content || '', customer_id || null, priority || 'normal');
  res.status(201).json(db.prepare('SELECT * FROM team_notes WHERE id = ?').get(result.lastInsertRowid));
});

app.delete('/api/notes/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM team_notes WHERE id = ? AND user_id = ?').run(req.params.id, req.session.userId);
  res.json({ success: true });
});

// ========================
// ACHIEVEMENTS / GAMIFICATION
// ========================
app.get('/api/achievements', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const achievements = db.prepare('SELECT * FROM achievements WHERE user_id = ? ORDER BY earned_at DESC').all(userId);
  const totalPoints = achievements.reduce((sum, a) => sum + (a.points || 0), 0);
  res.json({ achievements, totalPoints });
});

// ========================
// PAYMENTS / UPGRADE
// ========================
app.post('/api/payments/upgrade', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const { plan, payment_method, amount } = req.body;
  
  if (!plan || !payment_method) return res.status(400).json({ error: 'Missing required fields' });

  // Simulate payment processing (always succeeds in demo)
  const transactionId = 'TXN_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9).toUpperCase();

  db.prepare('INSERT INTO payments (user_id, amount, status, plan, payment_method, transaction_id) VALUES (?, ?, ?, ?, ?, ?)')
    .run(userId, amount || 0, 'completed', plan, payment_method, transactionId);

  // Upgrade user plan
  db.prepare('UPDATE users SET plan = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(plan, userId);

  // Add achievement
  db.prepare('INSERT INTO achievements (user_id, title, description, points, badge_icon) VALUES (?, ?, ?, ?, ?)')
    .run(userId, 'Usuário Pro!', 'Fez upgrade para o plano Pro', 500, '⭐');

  // Add notification
  db.prepare('INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)')
    .run(userId, 'Upgrade Realizado!', `Seu plano foi atualizado para ${plan}. Aproveite todos os recursos!`, 'success');

  const user = db.prepare('SELECT id, name, email, photo_url, plan FROM users WHERE id = ?').get(userId);
  res.json({ success: true, transactionId, user });
});

app.get('/api/payments/history', requireAuth, (req, res) => {
  const userId = req.session.userId;
  const payments = db.prepare('SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC').all(userId);
  res.json(payments);
});

// ========================
// REPORTS ROUTE
// ========================
app.get('/api/reports/summary', requireAuth, (req, res) => {
  const userId = req.session.userId;
  
  const customers = db.prepare('SELECT * FROM customers WHERE user_id = ?').all(userId);
  const sales = db.prepare('SELECT * FROM sales WHERE user_id = ?').all(userId);
  const nps = db.prepare('SELECT * FROM nps_surveys WHERE user_id = ?').all(userId);
  
  const topCustomers = db.prepare(`
    SELECT name, email, total_spent, purchase_count, segment FROM customers 
    WHERE user_id = ? ORDER BY total_spent DESC LIMIT 5
  `).all(userId);

  res.json({
    totalCustomers: customers.length,
    activeCustomers: customers.filter(c => c.status === 'active').length,
    totalRevenue: sales.reduce((sum, s) => sum + s.amount, 0),
    totalSales: sales.length,
    avgNPS: nps.length > 0 ? Math.round(nps.reduce((sum, n) => sum + n.score, 0) / nps.length * 10) / 10 : 0,
    topCustomers,
    generatedAt: new Date().toISOString()
  });
});

// SPA fallback for HTML pages
const pages = ['dashboard', 'customers', 'analytics', 'nps', 'reports', 'team', 'gamification', 'settings', 'pricing', 'login'];
pages.forEach(page => {
  app.get(`/${page}`, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', `${page}.html`));
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// MELHORIA 10 – Custom 404 page
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 CustomerFlow Analytics running at http://localhost:${PORT}`);
});
