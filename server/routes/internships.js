const express = require('express');
const Internship = require('../models/Internship');
const Application = require('../models/Application');
const auth = require('../middleware/auth');

const router = express.Router();

// Upload internship (Industry only)
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'industry') {
      return res.status(403).json({ message: 'Access denied. Industry role required.' });
    }

    const { title, description, skills, company, stipend, location } = req.body;

    // Validation
    if (!title || !description || !company) {
      return res.status(400).json({ message: 'Title, description, and company are required' });
    }

    // Process skills array
    const skillsArray = skills ? skills.split(',').map(skill => skill.trim()).filter(skill => skill) : [];

    const internship = new Internship({
      title,
      description,
      skills: skillsArray,
      company,
      stipend,
      location,
      uploadedBy: req.user._id
    });

    await internship.save();

    res.status(201).json({
      message: 'Internship uploaded successfully',
      internship
    });
  } catch (error) {
    console.error('Upload internship error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all internships (Students view)
router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Access denied. Student role required.' });
    }

    const internships = await Internship.find()
      .populate('uploadedBy', 'name company')
      .sort({ createdAt: -1 });

    res.json(internships);
  } catch (error) {
    console.error('Get internships error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get my internships (Industry dashboard)
router.get('/my', auth, async (req, res) => {
  try {
    if (req.user.role !== 'industry') {
      return res.status(403).json({ message: 'Access denied. Industry role required.' });
    }

    const internships = await Internship.find({ uploadedBy: req.user._id })
      .sort({ createdAt: -1 });

    res.json(internships);
  } catch (error) {
    console.error('Get my internships error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get internship by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id)
      .populate('uploadedBy', 'name company');

    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }

    res.json(internship);
  } catch (error) {
    console.error('Get internship error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update internship (Industry only)
router.put('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'industry') {
      return res.status(403).json({ message: 'Access denied. Industry role required.' });
    }

    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }
    if (String(internship.uploadedBy) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only edit your own internships' });
    }

    const { title, description, skills, company, stipend, location } = req.body;
    if (!title || !description || !company) {
      return res.status(400).json({ message: 'Title, description, and company are required' });
    }
    const skillsArray = skills ? skills.split(',').map(s => s.trim()).filter(Boolean) : [];

    internship.title = title;
    internship.description = description;
    internship.company = company;
    internship.stipend = stipend;
    internship.location = location;
    internship.skills = skillsArray;

    await internship.save();
    res.json({ message: 'Internship updated successfully', internship });
  } catch (error) {
    console.error('Update internship error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete internship (Industry only)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'industry') {
      return res.status(403).json({ message: 'Access denied. Industry role required.' });
    }
    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }
    if (String(internship.uploadedBy) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only delete your own internships' });
    }

    await Application.deleteMany({ internshipId: internship._id });
    await internship.deleteOne();
    res.json({ message: 'Internship deleted successfully' });
  } catch (error) {
    console.error('Delete internship error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
