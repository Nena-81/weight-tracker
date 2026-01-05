const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const path = require('path');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

const db = new sqlite3.Database('./database.db');

// إنشاء الجداول إذا ما موجودة
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password_hash TEXT,
    goal_weight REAL
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS weights (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    weight REAL,
    waist REAL,
    chest REAL,
    hips REAL,
    notes TEXT,
    date TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);
});

// تسجيل جديد
app.post('/register', async (req, res) => {
  const { username, password, goal_weight } = req.body;
  const hash = await bcrypt.hash(password, 10);

  db.run(`INSERT INTO users (username, password_hash, goal_weight) VALUES (?, ?, ?)`,
    [username, hash, goal_weight],
    function(err) {
      if (err) return res.send("اسم المستخدم موجود مسبقاً!");
      res.redirect('/index.html');
    });
});

// تسجيل دخول
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  db.get(`SELECT * FROM users WHERE username = ?`, [username], async (err, user) => {
    if (!user) return res.send("المستخدم غير موجود!");
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.send("كلمة المرور خاطئة!");
    res.redirect(`/dashboard.html?user_id=${user.id}`);
  });
});

// إدخال الوزن
app.post('/add-weight', (req, res) => {
  const { user_id, weight, waist, chest, hips, notes, date } = req.body;
  db.run(`INSERT INTO weights (user_id, weight, waist, chest, hips, notes, date)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [user_id, weight, waist, chest, hips, notes, date],
    (err) => { res.redirect(`/dashboard.html?user_id=${user_id}`); });
});

// استرجاع بيانات الوزن للمستخدم
app.get('/weights/:user_id', (req, res) => {
  const user_id = req.params.user_id;
  db.all(`SELECT * FROM weights WHERE user_id = ? ORDER BY date`, [user_id], (err, rows) => {
    res.json(rows);
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
