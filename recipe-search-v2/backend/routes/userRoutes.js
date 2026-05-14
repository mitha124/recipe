const express = require('express');
const router  = express.Router();
const {
  getProfile, updateProfile, getMyProfile,
  getNotificationSettings, updateNotificationSettings,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/me',                    protect, getMyProfile);
router.put('/me',                    protect, upload.single('profileImage'), updateProfile);
router.get('/me/notifications',      protect, getNotificationSettings);
router.put('/me/notifications',      protect, updateNotificationSettings);
router.get('/:id',                   getProfile);

module.exports = router;
