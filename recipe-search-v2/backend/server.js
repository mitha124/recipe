'use strict';
require('dotenv').config();
const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');
const path     = require('path');

const app = express();
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));
app.use(cors({ origin: ['http://localhost:3000','http://127.0.0.1:3000'], credentials: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth',          require('./routes/authRoutes'));
app.use('/api/recipes',       require('./routes/recipeRoutes'));
app.use('/api/users',         require('./routes/userRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/ai',            require('./routes/aiRoutes'));

app.get('/api/health', (req, res) => res.json({
  status:    'OK',
  message:   '🍳 RecipeShare API running!',
  email:     !!(process.env.EMAIL_USER && process.env.EMAIL_PASS) ? 'configured' : 'not configured',
  scheduler: 'running',
}));

app.use('*', (req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    return res.status(400).json({ success: false, message: `${field} already exists` });
  }
  res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Server Error' });
});

// ── Verify Gmail SMTP on startup ───────────────────────────────
const verifyEmailOnStartup = async () => {
  const emailUser = (process.env.EMAIL_USER || '').trim();
  const emailPass = (process.env.EMAIL_PASS || '').replace(/\s+/g, '');

  if (!emailUser || !emailPass) {
    console.log('⚠️  Email not configured — bell notifications will still work.');
    console.log('   To enable email: add EMAIL_USER and EMAIL_PASS to backend/.env');
    console.log('   Get App Password: https://myaccount.google.com/apppasswords');
    return;
  }

  const nodemailer = require('nodemailer');
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com', port: 587, secure: false,
    auth: { user: emailUser, pass: emailPass },
    tls:  { rejectUnauthorized: false },
    connectionTimeout: 10000,
  });

  try {
    await transporter.verify();
    console.log(`✅ Email configured — notifications will be sent from ${emailUser}`);
    console.log(`   Emails go to each user's own login/registered email address`);
    transporter.close();
  } catch (err) {
    console.error(`❌ Email config error: ${err.message}`);
    if (/535|534|Invalid login|EAUTH/i.test(err.message)) {
      console.error('');
      console.error('   ╔══════════════════════════════════════════════════════╗');
      console.error('   ║  Gmail login failed. Fix:                            ║');
      console.error('   ║  1. https://myaccount.google.com/security            ║');
      console.error('   ║     → Turn on 2-Step Verification                   ║');
      console.error('   ║  2. https://myaccount.google.com/apppasswords        ║');
      console.error('   ║     → Create app password → copy 16-char code       ║');
      console.error('   ║  3. In .env: EMAIL_PASS=xxxxxxxxxxxxxxxx             ║');
      console.error('   ║     (no spaces in the password)                     ║');
      console.error('   ║  4. Restart: npm run dev                             ║');
      console.error('   ╚══════════════════════════════════════════════════════╝');
    }
    transporter.close();
  }
};

const PORT = process.env.PORT || 5000;
if (!process.env.MONGODB_URI) { console.error('❌ MONGODB_URI missing in .env!'); process.exit(1); }

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('✅ MongoDB Connected');
    app.listen(PORT, async () => {
      console.log(`🚀 Server running: http://localhost:${PORT}`);
      console.log('');

      // Check email config at startup
      await verifyEmailOnStartup();
      console.log('');

      // Start scheduler
      const { startScheduler } = require('./services/scheduler');
      startScheduler();

      console.log('');
      console.log('═══════════════════════════════════════════════════');
      console.log('  ✅ RecipeShare is running!');
      console.log(`  🌐 API    : http://localhost:${PORT}`);
      console.log('  📧 Email  : sent to each user\'s login email');
      console.log('  📅 Alerts : Morning | Afternoon | Night (per user)');
      console.log('═══════════════════════════════════════════════════');
    });
  })
  .catch(err => { console.error('❌ MongoDB error:', err.message); process.exit(1); });

module.exports = app;
