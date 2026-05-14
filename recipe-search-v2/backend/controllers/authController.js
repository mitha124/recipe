'use strict';
const User = require('../models/User');

const sendToken = (user, code, res) => {
  const token = user.generateToken();
  res.status(code).json({
    success: true,
    token,
    user: {
      _id:   user._id,
      name:  user.name,
      email: user.email,
      role:  user.role,
    },
  });
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: 'All fields are required' });

    const normalizedEmail = email.toLowerCase().trim();

    if (await User.findOne({ email: normalizedEmail }))
      return res.status(400).json({ success: false, message: 'Email already registered' });

    const user = await User.create({ name, email: normalizedEmail, password });

    console.log('\n✅ New user registered:');
    console.log(`   Name  : ${user.name}`);
    console.log(`   Email : ${user.email}  ← this is the login email`);
    console.log(`   ID    : ${user._id}`);
    console.log('   Notifications will be sent to this email address at their set times\n');

    // Send welcome email to the user's registered login email
    // Run async — don't block the response
    const { sendWelcomeEmail } = require('../services/emailService');
    sendWelcomeEmail(user.email, user.name)
      .then(ok => {
        if (ok) console.log(`   ✅ Welcome email delivered to ${user.email}`);
        else    console.log(`   ⚠️  Welcome email not sent (check EMAIL_USER/EMAIL_PASS in .env)`);
      })
      .catch(err => console.error('   ❌ Welcome email error:', err.message));

    sendToken(user, 201, res);
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password are required' });

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid email or password' });

    console.log(`\n✅ User logged in: ${user.email}`);
    console.log(`   Notifications configured for: ${user.email}\n`);

    sendToken(user, 200, res);
  } catch (err) { next(err); }
};

exports.getMe = async (req, res) => {
  const user = await User.findById(req.user.id)
    .populate('savedRecipes', 'title category cookTime');
  res.json({ success: true, user });
};
