'use strict';
const cron = require('node-cron');

const getLocalTime = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
};

// Prevent duplicate sends for same user+slot within the same minute
const sentLog = new Map();

const startScheduler = () => {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';
  console.log('');
  console.log('⏰  Notification scheduler started!');
  console.log(`🌍  Timezone : ${tz}`);
  console.log(`🕐  Time now : ${getLocalTime()}`);
  console.log('📧  Emails go to each user\'s login (registered) email address');
  console.log('📅  Checks every minute — fires at morning / afternoon / night times');
  console.log('');

  cron.schedule('* * * * *', async () => {
    try { await checkAndSendNotifications(); }
    catch (err) { console.error('❌ Scheduler error:', err.message); }
  });
};

const checkAndSendNotifications = async () => {
  const User                  = require('../models/User');
  const { sendUserNotification } = require('./emailService');

  const now = getLocalTime();

  // Clear log entries from previous minutes
  for (const [key] of sentLog) {
    if (!key.endsWith(now)) sentLog.delete(key);
  }

  // Fetch all active users who have notifications enabled
  const users = await User.find({
    $and: [
      { $or: [{ isActive: true }, { isActive: { $exists: false } }] },
      { $or: [
        { 'notificationSettings.enabled': true },
        { 'notificationSettings.enabled': { $exists: false } },
      ]},
    ],
  }).select('name email notificationSettings');

  if (!users.length) return;

  for (const user of users) {
    // Must have a valid login email
    if (!user.email || !user.email.includes('@')) {
      console.warn(`⚠️  Skipping user ${user._id} — missing email`);
      continue;
    }

    const s  = user.notificationSettings || {};
    const id = String(user._id);

    // Helper: fire a slot if time matches and not already sent this minute
    const trySlot = async (slotName, timeKey, defaultTime, timeType) => {
      const enabled  = s[`${slotName}Enabled`] !== false;
      const slotTime = ((s[timeKey] || '').replace(/\s+/g, '') || defaultTime);
      const logKey   = `${id}:${slotName}:${now}`;

      if (enabled && slotTime === now && !sentLog.has(logKey)) {
        sentLog.set(logKey, true);
        console.log(`⏰ [${now}] ${slotName.padEnd(9)} → ${user.email}`);
        await sendUserNotification(user, timeType);
      }
    };

    await trySlot('morning',   'morningTime',   '07:00', 'morning');
    await trySlot('afternoon', 'afternoonTime', '13:00', 'afternoon');
    await trySlot('night',     'nightTime',     '20:00', 'evening');
  }
};

module.exports = { startScheduler, checkAndSendNotifications };
