const User   = require('../models/User');
const Recipe = require('../models/Recipe');

exports.getProfile = async (req, res, next) => {
  try {
    const user    = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const recipes = await Recipe.find({ author: req.params.id, isActive: true }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, user, recipes });
  } catch (err) { next(err); }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, bio } = req.body;
    const update = {};
    if (name) update.name = name;
    if (bio !== undefined) update.bio = bio;
    if (req.file) update.profileImage = `http://localhost:5000/uploads/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(req.user.id, update, { new: true }).select('-password');
    res.json({ success: true, user });
  } catch (err) { next(err); }
};

exports.getMyProfile = async (req, res, next) => {
  try {
    const user    = await User.findById(req.user.id).select('-password');
    const recipes = await Recipe.find({ author: req.user.id, isActive: true }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, user, recipes });
  } catch (err) { next(err); }
};

exports.getNotificationSettings = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('notificationSettings');
    res.json({ success: true, settings: user.notificationSettings });
  } catch (err) { next(err); }
};

exports.updateNotificationSettings = async (req, res, next) => {
  try {
    const {
      enabled, emailEnabled, webEnabled,
      morningEnabled,   morningTime,
      afternoonEnabled, afternoonTime,
      nightEnabled,     nightTime,
    } = req.body;

    const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
    for (const [val, label] of [[morningTime,'morning'],[afternoonTime,'afternoon'],[nightTime,'night']]) {
      if (val !== undefined && !TIME_REGEX.test(val))
        return res.status(400).json({ success: false, message: `Invalid ${label} time. Use HH:MM (e.g. 07:30)` });
    }

    const fields = {};
    if (enabled           !== undefined) fields['notificationSettings.enabled']           = enabled;
    if (emailEnabled      !== undefined) fields['notificationSettings.emailEnabled']      = emailEnabled;
    if (webEnabled        !== undefined) fields['notificationSettings.webEnabled']        = webEnabled;
    if (morningEnabled    !== undefined) fields['notificationSettings.morningEnabled']    = morningEnabled;
    if (morningTime       !== undefined) fields['notificationSettings.morningTime']       = morningTime;
    if (afternoonEnabled  !== undefined) fields['notificationSettings.afternoonEnabled']  = afternoonEnabled;
    if (afternoonTime     !== undefined) fields['notificationSettings.afternoonTime']     = afternoonTime;
    if (nightEnabled      !== undefined) fields['notificationSettings.nightEnabled']      = nightEnabled;
    if (nightTime         !== undefined) fields['notificationSettings.nightTime']         = nightTime;

    const user = await User.findByIdAndUpdate(req.user.id, { $set: fields }, { new: true }).select('notificationSettings');
    res.json({ success: true, settings: user.notificationSettings, message: '✅ Notification settings saved!' });
  } catch (err) { next(err); }
};
