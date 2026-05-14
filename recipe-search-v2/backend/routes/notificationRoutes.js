const express      = require('express');
const router       = express.Router();
const Notification = require('../models/Notification');
const User         = require('../models/User');
const { protect }  = require('../middleware/auth');

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
const badTime    = (v, label) =>
  v !== undefined && !TIME_REGEX.test(v)
    ? `Invalid ${label} time — use HH:MM e.g. 07:30`
    : null;

// ── GET server status ──────────────────────────────────────────
router.get('/status', protect, async (req, res) => {
  try {
    const emailOk = !!(process.env.EMAIL_USER && process.env.EMAIL_PASS);
    const user    = await User.findById(req.user.id);
    const now     = new Date();
    const hh      = String(now.getHours()).padStart(2,'0');
    const mm      = String(now.getMinutes()).padStart(2,'0');
    const tz      = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';
    res.json({
      success: true, configured: emailOk, schedulerRunning: true,
      serverTime: `${hh}:${mm}`, serverTimezone: tz,
      userSettings: user?.notificationSettings,
    });
  } catch (err) { res.status(500).json({ success:false, message: err.message }); }
});

// ── POST test-email — sends real email to logged-in user's login email ──
router.post('/test-email', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success:false, message:'User not found' });

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return res.status(400).json({
        success: false,
        message: 'Email not configured. Add EMAIL_USER and EMAIL_PASS to backend/.env then restart the server.',
      });
    }

    const { sendEmail } = require('../services/emailService');
    console.log(`\n📧 Test email requested by ${user.email}`);

    const ok = await sendEmail(user.email, user.name, 'morning');
    if (ok) {
      res.json({ success:true, message:`✅ Test email sent to ${user.email}! Check your inbox (and spam folder).` });
    } else {
      res.status(500).json({
        success: false,
        message: `Email failed. Check the backend terminal for details. Most common fix: make sure EMAIL_PASS is a Gmail App Password from https://myaccount.google.com/apppasswords`,
      });
    }
  } catch (err) { res.status(500).json({ success:false, message: err.message }); }
});

// ── GET my settings ────────────────────────────────────────────
router.get('/settings', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ success:true, settings: user.notificationSettings });
  } catch (err) { res.status(500).json({ success:false, message: err.message }); }
});

// ── PUT save settings ──────────────────────────────────────────
router.put('/settings', protect, async (req, res) => {
  try {
    const {
      enabled, emailEnabled, webEnabled,
      morningEnabled,   morningTime,
      afternoonEnabled, afternoonTime,
      nightEnabled,     nightTime,
    } = req.body;

    // Validate all time fields
    for (const [v, label] of [
      [morningTime,'morning'], [afternoonTime,'afternoon'], [nightTime,'night']
    ]) {
      const e = badTime(v, label);
      if (e) return res.status(400).json({ success:false, message: e });
    }

    const u = {};
    if (enabled           !== undefined) u['notificationSettings.enabled']           = enabled;
    if (emailEnabled      !== undefined) u['notificationSettings.emailEnabled']      = emailEnabled;
    if (webEnabled        !== undefined) u['notificationSettings.webEnabled']        = webEnabled;
    if (morningEnabled    !== undefined) u['notificationSettings.morningEnabled']    = morningEnabled;
    if (morningTime       !== undefined) u['notificationSettings.morningTime']       = morningTime;
    if (afternoonEnabled  !== undefined) u['notificationSettings.afternoonEnabled']  = afternoonEnabled;
    if (afternoonTime     !== undefined) u['notificationSettings.afternoonTime']     = afternoonTime;
    if (nightEnabled      !== undefined) u['notificationSettings.nightEnabled']      = nightEnabled;
    if (nightTime         !== undefined) u['notificationSettings.nightTime']         = nightTime;

    const user = await User.findByIdAndUpdate(req.user.id, { $set: u }, { new: true });
    const s    = user.notificationSettings;

    console.log(`\n✅ Settings saved for ${user.email}`);
    console.log(`   Notifications : ${s.enabled ? 'ON' : 'OFF'} | Email: ${s.emailEnabled ? 'ON' : 'OFF'} | Web: ${s.webEnabled ? 'ON' : 'OFF'}`);
    console.log(`   Morning   : ${s.morningEnabled   ? s.morningTime   : 'OFF'}`);
    console.log(`   Afternoon : ${s.afternoonEnabled ? s.afternoonTime : 'OFF'}`);
    console.log(`   Night     : ${s.nightEnabled     ? s.nightTime     : 'OFF'}\n`);

    res.json({ success:true, settings: user.notificationSettings, message:'Settings saved!' });
  } catch (err) { res.status(500).json({ success:false, message: err.message }); }
});

// ── GET inbox ──────────────────────────────────────────────────
router.get('/my', protect, async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id })
      .sort({ createdAt:-1 }).limit(20);
    const unread = await Notification.countDocuments({ user: req.user.id, isRead: false });
    res.json({ success:true, notifications, unread });
  } catch (err) { res.status(500).json({ success:false, message: err.message }); }
});

// ── PUT mark all read ──────────────────────────────────────────
router.put('/read-all', protect, async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user.id, isRead: false }, { isRead: true });
    res.json({ success:true });
  } catch (err) { res.status(500).json({ success:false, message: err.message }); }
});

// ── PUT mark one read ──────────────────────────────────────────
router.put('/:id/read', protect, async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ success:true });
  } catch (err) { res.status(500).json({ success:false, message: err.message }); }
});

module.exports = router;
