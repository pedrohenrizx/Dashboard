const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname);
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const db = new Database(path.join(dbDir, 'customerflow.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    firebase_uid TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    photo_url TEXT,
    plan TEXT DEFAULT 'free',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    location TEXT,
    segment TEXT DEFAULT 'new',
    status TEXT DEFAULT 'active',
    total_spent REAL DEFAULT 0,
    purchase_count INTEGER DEFAULT 0,
    last_purchase DATETIME,
    acquisition_channel TEXT DEFAULT 'website',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    customer_id INTEGER,
    amount REAL NOT NULL,
    product TEXT,
    channel TEXT DEFAULT 'website',
    status TEXT DEFAULT 'completed',
    sale_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS nps_surveys (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    customer_id INTEGER,
    score INTEGER NOT NULL CHECK(score >= 0 AND score <= 10),
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS team_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    author_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    customer_id INTEGER,
    priority TEXT DEFAULT 'normal',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    message TEXT,
    type TEXT DEFAULT 'info',
    read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    points INTEGER DEFAULT 0,
    badge_icon TEXT,
    earned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    plan TEXT NOT NULL,
    payment_method TEXT,
    transaction_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

// Seed demo data function
function seedDemoData(userId) {
  const existingCustomers = db.prepare('SELECT COUNT(*) as count FROM customers WHERE user_id = ?').get(userId);
  if (existingCustomers.count > 0) return;

  const channels = ['website', 'social_media', 'store', 'referral', 'email'];
  const segments = ['new', 'recurring', 'inactive', 'vip'];
  const locations = ['São Paulo, SP', 'Rio de Janeiro, RJ', 'Belo Horizonte, MG', 'Curitiba, PR', 'Salvador, BA', 'Fortaleza, CE'];
  const names = [
    'Ana Silva', 'Carlos Oliveira', 'Marina Santos', 'João Costa', 'Fernanda Lima',
    'Roberto Mendes', 'Juliana Ferreira', 'Pedro Alves', 'Camila Rodrigues', 'Lucas Martins',
    'Beatriz Nascimento', 'Rodrigo Carvalho', 'Isabela Barbosa', 'Thiago Gonçalves', 'Letícia Pereira',
    'Marcelo Sousa', 'Priscila Ribeiro', 'Felipe Castro', 'Vanessa Teixeira', 'Bruno Vieira'
  ];

  const insertCustomer = db.prepare(`
    INSERT INTO customers (user_id, name, email, phone, location, segment, status, total_spent, purchase_count, last_purchase, acquisition_channel)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertSale = db.prepare(`
    INSERT INTO sales (user_id, customer_id, amount, product, channel, sale_date)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertNPS = db.prepare(`
    INSERT INTO nps_surveys (user_id, customer_id, score, comment, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);

  const products = ['Plano Básico', 'Plano Premium', 'Consultoria', 'Treinamento', 'Suporte Pro'];

  names.forEach((name, i) => {
    const spent = Math.round((Math.random() * 5000 + 100) * 100) / 100;
    const purchases = Math.floor(Math.random() * 20 + 1);
    const daysAgo = Math.floor(Math.random() * 180);
    const lastPurchase = new Date(Date.now() - daysAgo * 86400000).toISOString();
    const segment = segments[Math.floor(Math.random() * segments.length)];
    const channel = channels[Math.floor(Math.random() * channels.length)];
    const location = locations[Math.floor(Math.random() * locations.length)];

    const result = insertCustomer.run(
      userId, name, `${name.toLowerCase().replace(' ', '.')}@email.com`,
      `(11) 9${Math.floor(Math.random() * 9000 + 1000)}-${Math.floor(Math.random() * 9000 + 1000)}`,
      location, segment, i < 16 ? 'active' : 'inactive',
      spent, purchases, lastPurchase, channel
    );

    const customerId = result.lastInsertRowid;

    // Add sales history
    for (let s = 0; s < Math.min(purchases, 5); s++) {
      const saleDate = new Date(Date.now() - Math.floor(Math.random() * 365) * 86400000).toISOString();
      insertSale.run(userId, customerId, Math.round((Math.random() * 800 + 50) * 100) / 100,
        products[Math.floor(Math.random() * products.length)], channel, saleDate);
    }

    // Add NPS scores
    if (Math.random() > 0.4) {
      const score = Math.floor(Math.random() * 11);
      const comments = ['Ótimo serviço!', 'Poderia melhorar o suporte.', 'Muito satisfeito!', 'Recomendo a todos.', 'Bom produto.'];
      const daysAgoNPS = Math.floor(Math.random() * 90);
      insertNPS.run(userId, customerId, score, 
        comments[Math.floor(Math.random() * comments.length)],
        new Date(Date.now() - daysAgoNPS * 86400000).toISOString());
    }
  });

  // Add notifications
  const notifications = [
    { title: 'Alerta de Churn', message: '3 clientes VIP estão em risco de cancelamento', type: 'warning' },
    { title: 'Meta Atingida!', message: 'Sua equipe atingiu 110% da meta mensal de retenção', type: 'success' },
    { title: 'Novo Relatório', message: 'Relatório mensal de performance está pronto para download', type: 'info' },
  ];

  const insertNotif = db.prepare('INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)');
  notifications.forEach(n => insertNotif.run(userId, n.title, n.message, n.type));

  // Add achievements
  const insertAchiev = db.prepare('INSERT INTO achievements (user_id, title, description, points, badge_icon) VALUES (?, ?, ?, ?, ?)');
  insertAchiev.run(userId, 'Primeiro Cliente', 'Cadastrou seu primeiro cliente', 50, '🏆');
  insertAchiev.run(userId, 'Analista Iniciante', 'Gerou seu primeiro relatório', 100, '📊');
}

module.exports = { db, seedDemoData };
