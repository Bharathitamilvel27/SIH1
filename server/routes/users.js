const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// Get my profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('name email role profile');
    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update my profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { gender, phone, location, skills, resumeUrl } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // skills can be array or comma-separated string
    let skillsArr = [];
    if (Array.isArray(skills)) skillsArr = skills;
    else if (typeof skills === 'string') skillsArr = skills.split(',').map(s => s.trim()).filter(Boolean);

    user.profile = {
      ...user.profile,
      gender: gender ?? user.profile?.gender,
      phone: phone ?? user.profile?.phone,
      location: location ?? user.profile?.location,
      skills: skillsArr.length ? skillsArr : (user.profile?.skills || []),
      resumeUrl: resumeUrl ?? user.profile?.resumeUrl,
    };

    await user.save();

    res.json({ message: 'Profile updated', user: { id: user._id, name: user.name, email: user.email, role: user.role, profile: user.profile } });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
