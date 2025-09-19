const express = require('express');
const Application = require('../models/Application');
const Internship = require('../models/Internship');
const auth = require('../middleware/auth');

const router = express.Router();

// Apply for internship (Student only)
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Access denied. Student role required.' });
    }

    const { internshipId, resumeUrl } = req.body;

    if (!internshipId) {
      return res.status(400).json({ message: 'Internship ID is required' });
    }

    // Check if internship exists
    const internship = await Internship.findById(internshipId);
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      studentId: req.user._id,
      internshipId: internshipId
    });

    if (existingApplication) {
      return res.status(400).json({ message: 'You have already applied for this internship' });
    }

    // Create application
    const application = new Application({
      studentId: req.user._id,
      internshipId: internshipId,
      resumeUrl: resumeUrl || undefined
    });

    await application.save();

    res.status(201).json({
      message: 'Application submitted successfully',
      application
    });
  } catch (error) {
    console.error('Apply for internship error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get my applications (Student dashboard)
router.get('/my', auth, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Access denied. Student role required.' });
    }

    const applications = await Application.find({ studentId: req.user._id })
      .populate('internshipId', 'title description company skills')
      .sort({ appliedAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error('Get my applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get applications for my internships (Industry view)
router.get('/for-my-internships', auth, async (req, res) => {
  try {
    if (req.user.role !== 'industry') {
      return res.status(403).json({ message: 'Access denied. Industry role required.' });
    }

    // Get all internships uploaded by this industry user
    const myInternships = await Internship.find({ uploadedBy: req.user._id });
    const internshipIds = myInternships.map(internship => internship._id);

    // Get applications for these internships
    const applications = await Application.find({ 
      internshipId: { $in: internshipIds } 
    })
      .populate('studentId', 'name email')
      .populate('internshipId', 'title company')
      .sort({ appliedAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error('Get applications for my internships error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get applications for a specific internship (Industry only)
router.get('/by-internship/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'industry') {
      return res.status(403).json({ message: 'Access denied. Industry role required.' });
    }

    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }
    if (String(internship.uploadedBy) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only view applicants for your own internships' });
    }

    const applications = await Application.find({ internshipId: req.params.id })
      .populate('studentId', 'name email profile')
      .populate('internshipId', 'title company')
      .sort({ appliedAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error('Get applications by internship error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
