'use strict';
const nodemailer   = require('nodemailer');
const Notification = require('../models/Notification');

// ── Message pool ───────────────────────────────────────────────
const MESSAGES = {
  morning: [
    { subject:'🌅 Good Morning from RecipeShare!',         heading:'Good Morning, {name}! 🌅',       body:'Have you had your breakfast yet? Start your day with energy and a warm homemade meal. A good breakfast keeps you focused all day long. Visit RecipeShare and discover easy breakfast recipes you can make in just 10 minutes!',   cta:'See Breakfast Recipes' },
    { subject:'☀️ Rise and Cook! Your Morning Reminder',   heading:'Wake Up & Cook, {name}! ☀️',     body:'Good morning! The best way to start your day is with a warm homemade breakfast. Whether it is a quick omelette, toast, or a smoothie — cooking at home is healthier and tastier. Check RecipeShare for quick morning ideas.',    cta:'Find Quick Recipes'    },
    { subject:'🍳 Morning Cooking Motivation!',            heading:'Hello {name}, Time to Cook! 🍳',  body:'A new day means a new chance to cook something delicious! People who eat a home-cooked breakfast are more productive. Head over to RecipeShare and find your perfect morning recipe today.',                                       cta:'Explore Breakfast'     },
  ],
  afternoon: [
    { subject:'☀️ Lunchtime! Cook Something Tasty Today',  heading:"Hey {name}, It's Lunchtime! 🍽️", body:"It's lunchtime! Feeling hungry? Skip the outside food today and try something tasty at home. Your body will thank you. Visit RecipeShare for quick and easy lunch ideas you can prepare in under 30 minutes.",                  cta:'See Lunch Recipes'     },
    { subject:'🥘 Afternoon Hunger? We Have You Covered!', heading:'Lunch Break, {name}! 🥘',         body:'Lunchtime is the best time to recharge! A good homemade meal gives you energy to power through the rest of the day. We have hundreds of quick and easy lunch recipes waiting for you on RecipeShare.',                          cta:'Find Lunch Ideas'      },
    { subject:'🍲 Cook Your Lunch Today!',                 heading:'Midday Cooking Time! 🍲',          body:'Nothing beats a freshly cooked homemade lunch. It is healthier, cheaper, and more satisfying than takeout. Take 20 minutes and cook something amazing — RecipeShare has the perfect recipe for you!',                           cta:'Start Cooking Now'     },
  ],
  evening: [
    { subject:'🌙 Dinner Time! End Your Day Deliciously',  heading:'Good Evening, {name}! 🌙',        body:'Dinner time! End your day with a delicious homemade meal and relax with your family. Cooking dinner together is a wonderful way to connect and unwind after a busy day. Check out our easy dinner recipes on RecipeShare.',      cta:'See Dinner Recipes'    },
    { subject:'🌙 Time to Cook Dinner Tonight!',           heading:'Evening Cooking Time! 🍛',         body:'The day is almost over — celebrate it with a wonderful home-cooked dinner! Whether you want something simple or special, RecipeShare has recipes for every mood. Visit us and cook something amazing tonight.',                  cta:'Find Dinner Ideas'     },
    { subject:"🌟 Make Tonight's Dinner Special!",         heading:'Hey {name}, Cook Tonight! 🌟',     body:'There is something truly special about sitting down to a meal you cooked yourself. Tonight, skip the delivery apps and make something delicious at home. Your family will love it — RecipeShare is here every step of the way.', cta:'Get Recipe Ideas'      },
  ],
};

const pickMessage = (timeType) => {
  const pool = MESSAGES[timeType] || MESSAGES.morning;
  return pool[Math.floor(Math.random() * pool.length)];
};

// ── Get SMTP credentials — strips ALL whitespace from App Password ─
const getCreds = () => ({
  user: (process.env.EMAIL_USER || '').trim(),
  pass: (process.env.EMAIL_PASS || '').replace(/\s+/g, ''),  // remove all spaces
});

// ── Build a fresh transporter every time ───────────────────────
const makeTransporter = ({ user, pass }) =>
  nodemailer.createTransport({
    host:   'smtp.gmail.com',
    port:   587,
    secure: false,               // STARTTLS
    auth:   { user, pass },
    tls:    { rejectUnauthorized: false },
    connectionTimeout: 20000,
    greetingTimeout:   15000,
    socketTimeout:     30000,
  });

// ── Reminder email HTML ────────────────────────────────────────
const buildHTML = (msgData, userName, timeType) => {
  const url     = (process.env.FRONTEND_URL || 'http://localhost:3000').trim();
  const heading = msgData.heading.replace('{name}', userName);
  const bg      = { morning:'#fff8f0', afternoon:'#f0fff4', evening:'#fdf4ff' };
  const btn     = { morning:'#e65100', afternoon:'#2e7d32', evening:'#6a1b9a' };
  const banner  = { morning:'linear-gradient(135deg,#e65100,#ff8f00)', afternoon:'linear-gradient(135deg,#2e7d32,#43a047)', evening:'linear-gradient(135deg,#4a148c,#6a1b9a)' };
  const emo     = { morning:'🌅', afternoon:'☀️', evening:'🌙' };
  const lbl     = { morning:'Morning Reminder', afternoon:'Afternoon Reminder', evening:'Night Reminder' };

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,Helvetica,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" bgcolor="#f4f4f4" style="padding:20px 0;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;max-width:600px;width:100%;box-shadow:0 4px 24px rgba(0,0,0,.10);">
  <tr><td align="center" style="background:${banner[timeType]};padding:36px 32px 28px;">
    <p style="font-size:52px;margin:0 0 10px;">${emo[timeType]}</p>
    <h1 style="color:#fff;font-size:26px;font-weight:900;margin:0 0 10px;line-height:1.2;">${heading}</h1>
    <span style="display:inline-block;background:rgba(255,255,255,0.22);color:#fff;font-size:12px;font-weight:700;padding:4px 16px;border-radius:50px;border:1px solid rgba(255,255,255,0.35);">
      ⏰ RecipeShare ${lbl[timeType]}
    </span>
  </td></tr>
  <tr><td style="padding:32px 36px 24px;background:${bg[timeType]};">
    <p style="font-size:16px;color:#333;line-height:1.8;margin:0 0 24px;text-align:center;">${msgData.body}</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
    <tr><td style="background:#fff;border-left:5px solid ${btn[timeType]};border-radius:0 10px 10px 0;padding:14px 18px;">
      <p style="margin:0;color:${btn[timeType]};font-size:15px;font-weight:700;font-style:italic;">
        "Cooking at home is the best gift you can give yourself and your family. 🍽️"
      </p>
    </td></tr></table>
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:10px;margin-bottom:26px;">
    <tr><td style="padding:16px 20px;">
      <p style="margin:0 0 10px;font-size:11px;font-weight:800;color:#333;text-transform:uppercase;letter-spacing:1px;">🔗 Quick Links</p>
      <p style="margin:4px 0;"><a href="${url}/ingredient-search" style="color:${btn[timeType]};font-size:14px;font-weight:600;text-decoration:none;">🔍 Find recipes by ingredients</a></p>
      <p style="margin:4px 0;"><a href="${url}/recipes"           style="color:${btn[timeType]};font-size:14px;font-weight:600;text-decoration:none;">📖 Browse all recipes</a></p>
      <p style="margin:4px 0;"><a href="${url}/recipes/create"    style="color:${btn[timeType]};font-size:14px;font-weight:600;text-decoration:none;">✍️ Share your own recipe</a></p>
    </td></tr></table>
    <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
      <a href="${url}/recipes" style="display:inline-block;background:${btn[timeType]};color:#fff;text-decoration:none;padding:14px 36px;border-radius:50px;font-size:16px;font-weight:900;">
        🍳 ${msgData.cta} →
      </a>
    </td></tr></table>
  </td></tr>
  <tr><td align="center" style="padding:16px 32px;background:#1a1a1a;">
    <p style="color:rgba(255,255,255,0.55);font-size:12px;margin:0;">
      🍽️ <strong style="color:#fff;">RecipeShare</strong> — Your Daily Cooking Companion &nbsp;|&nbsp;
      <a href="${url}" style="color:#e74c3c;text-decoration:none;">Visit Website</a>
    </p>
  </td></tr>
</table></td></tr></table>
</body></html>`;
};

// ── Welcome email HTML ─────────────────────────────────────────
const buildWelcomeHTML = (userName) => {
  const url = (process.env.FRONTEND_URL || 'http://localhost:3000').trim();
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,Helvetica,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" bgcolor="#f4f4f4" style="padding:20px 0;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;max-width:600px;width:100%;box-shadow:0 4px 24px rgba(0,0,0,.10);">
  <tr><td align="center" style="background:linear-gradient(135deg,#7b1818,#c0392b);padding:36px 32px 28px;">
    <p style="font-size:52px;margin:0 0 10px;">🍽️</p>
    <h1 style="color:#fff;font-size:28px;font-weight:900;margin:0 0 10px;">Welcome to RecipeShare!</h1>
    <p style="color:rgba(255,255,255,0.9);font-size:15px;margin:0;">Hello ${userName}, your account is ready 🎉</p>
  </td></tr>
  <tr><td style="padding:32px 36px 28px;background:#fff8f8;">
    <p style="font-size:16px;color:#333;line-height:1.8;margin:0 0 20px;text-align:center;">
      You have successfully registered on <strong>RecipeShare</strong>!
      You will receive daily cooking reminders at the times you set in Notification Settings.
    </p>
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;margin-bottom:24px;border:1px solid #f0d0d0;">
    <tr><td style="padding:20px 24px;">
      <p style="margin:0 0 12px;font-size:13px;font-weight:800;color:#7b1818;text-transform:uppercase;letter-spacing:1px;">📅 Your Default Daily Reminders</p>
      <p style="margin:6px 0;font-size:15px;color:#333;">🌅 <strong>Morning</strong> — 7:00 AM</p>
      <p style="margin:6px 0;font-size:15px;color:#333;">☀️ <strong>Afternoon</strong> — 1:00 PM</p>
      <p style="margin:6px 0;font-size:15px;color:#333;">🌙 <strong>Night</strong> — 8:00 PM</p>
      <p style="margin:12px 0 0;font-size:13px;color:#888;">You can change these times anytime in Notification Settings.</p>
    </td></tr></table>
    <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
      <a href="${url}/notifications" style="display:inline-block;background:#c0392b;color:#fff;text-decoration:none;padding:14px 36px;border-radius:50px;font-size:16px;font-weight:900;">
        ⚙️ Set My Notification Times →
      </a>
    </td></tr></table>
  </td></tr>
  <tr><td align="center" style="padding:16px 32px;background:#1a1a1a;">
    <p style="color:rgba(255,255,255,0.55);font-size:12px;margin:0;">
      🍽️ <strong style="color:#fff;">RecipeShare</strong> — Your Daily Cooking Companion &nbsp;|&nbsp;
      <a href="${url}" style="color:#e74c3c;text-decoration:none;">Visit Website</a>
    </p>
  </td></tr>
</table></td></tr></table>
</body></html>`;
};

// ── Core email sender ──────────────────────────────────────────
// ALWAYS sends to the user's own registered login email address
const sendEmail = async (toEmail, userName, timeType, subject, html) => {
  const { user: smtpUser, pass: smtpPass } = getCreds();

  if (!smtpUser || !smtpPass) {
    console.warn('   ⚠️  EMAIL_USER or EMAIL_PASS not set in .env — skipping email');
    return false;
  }

  // Normalise and validate the recipient — must be the user's login email
  const recipient = (toEmail || '').trim().toLowerCase();
  if (!recipient || !recipient.includes('@') || !recipient.includes('.')) {
    console.error(`   ❌ Invalid recipient: "${toEmail}"`);
    return false;
  }

  const transporter = makeTransporter({ user: smtpUser, pass: smtpPass });

  try {
    // Test SMTP connection first
    await transporter.verify();

    const info = await transporter.sendMail({
      from:    `"RecipeShare" <${smtpUser}>`,   // sender = your Gmail
      to:      recipient,                         // receiver = user's login email
      subject: subject,
      html:    html,
    });

    console.log(`   ✅ Email sent to ${recipient} | id: ${info.messageId}`);
    transporter.close();
    return true;

  } catch (err) {
    transporter.close();
    console.error(`   ❌ Email FAILED to ${recipient} | ${err.message}`);

    if (/535|534|Invalid login|Username and Password|EAUTH/i.test(err.message)) {
      console.error('');
      console.error('   ╔══════════════════════════════════════════════════════╗');
      console.error('   ║  EMAIL AUTH ERROR — HOW TO FIX:                     ║');
      console.error('   ║  1. Go to https://myaccount.google.com/security      ║');
      console.error('   ║  2. Enable 2-Step Verification                       ║');
      console.error('   ║  3. Go to https://myaccount.google.com/apppasswords  ║');
      console.error('   ║  4. Create app password → copy the 16-char code      ║');
      console.error('   ║  5. In backend/.env:  EMAIL_PASS=xxxxxxxxxxxxxxxx    ║');
      console.error('   ║     (paste without spaces)                           ║');
      console.error('   ║  6. Restart backend: npm run dev                     ║');
      console.error('   ╚══════════════════════════════════════════════════════╝');
    }
    if (/ECONNREFUSED|ETIMEDOUT|ENOTFOUND|ENETUNREACH/i.test(err.message)) {
      console.error('   FIX: Cannot reach Gmail — check your internet connection.');
    }
    return false;
  }
};

// ── Send reminder notification email ──────────────────────────
const sendReminderEmail = async (toEmail, userName, timeType) => {
  const msgData = pickMessage(timeType);
  const subject = msgData.subject.replace('{name}', userName);
  const html    = buildHTML(msgData, userName, timeType);
  return sendEmail(toEmail, userName, timeType, subject, html);
};

// ── Send welcome email on registration ────────────────────────
const sendWelcomeEmail = async (toEmail, userName) => {
  const subject = `🍽️ Welcome to RecipeShare, ${userName}!`;
  const html    = buildWelcomeHTML(userName);
  return sendEmail(toEmail, userName, 'morning', subject, html);
};

// ── Create in-app bell notification ───────────────────────────
const createWebNotification = async (userId, timeType) => {
  try {
    const msgData = pickMessage(timeType);
    const titles  = {
      morning:   '🌅 Good Morning! Time to cook breakfast',
      afternoon: '☀️ Lunchtime! Cook something delicious',
      evening:   '🌙 Dinner time! End your day well',
    };
    const typeMap = { morning:'breakfast', afternoon:'lunch', evening:'dinner' };
    await Notification.create({
      user:    userId,
      title:   titles[timeType],
      message: msgData.body.substring(0, 140) + '...',
      type:    typeMap[timeType] || 'system',
      image:   '',
    });
    return true;
  } catch (err) {
    console.error(`   ❌ Bell notification error: ${err.message}`);
    return false;
  }
};

// ── Send full notification to one user ────────────────────────
// Sends to user.email — the email they used to register/login
const sendUserNotification = async (user, timeType) => {
  const s = user.notificationSettings || {};

  console.log(`\n🔔 Notifying [${timeType.toUpperCase()}] → ${user.name} <${user.email}>`);

  // 1. Bell notification in website inbox
  if (s.webEnabled !== false) {
    const ok = await createWebNotification(user._id, timeType);
    console.log(`   Bell  : ${ok ? '✅ sent' : '❌ failed'}`);
  } else {
    console.log('   Bell  : disabled by user');
  }

  // 2. Email to the user's registered login email
  if (s.emailEnabled !== false) {
    console.log(`   Email : sending to ${user.email} (login email)...`);
    await sendReminderEmail(user.email, user.name, timeType);
  } else {
    console.log('   Email : disabled by user');
  }
};

module.exports = {
  sendEmail,
  sendReminderEmail,
  sendWelcomeEmail,
  sendUserNotification,
  createWebNotification,
};
