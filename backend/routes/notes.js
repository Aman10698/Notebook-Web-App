const express = require('express');
const { body } = require('express-validator');
const Note = require('../models/Note');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// All routes require authentication
router.use(auth);

// @route   GET /api/notes
// @desc    Get all notes for the authenticated user
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { category, search, sort = 'createdAt', order = 'desc', archived = 'false' } = req.query;
    
    let query = { user: req.user._id };
    
    // Filter by archived status
    // Default behavior: show non-archived notes AND notes without the archived field
    // When archived=true: show only archived notes
    query.archived = archived === 'true' ? true : { $ne: true };
    
    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }
    
    // Search functionality
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Sorting
    const sortOptions = {};
    sortOptions[sort] = order === 'desc' ? -1 : 1;
    
    const notes = await Note.find(query)
      .sort(sortOptions)
      .populate('user', 'name email');
    
    res.json(notes);
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/notes/reminders
// @desc    Get all reminders for the authenticated user
// @access  Private
router.get('/reminders', async (req, res) => {
  try {
    const notes = await Note.find({
      user: req.user._id,
      'reminder.enabled': true,
      // Only show reminders for non-archived notes; include docs missing the field
      archived: { $ne: true }
    })
    .sort({ 'reminder.date': 1 })
    .populate('user', 'name email');
    
    res.json(notes);
  } catch (error) {
    console.error('Get reminders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/notes
// @desc    Create a new note
// @access  Private
router.post('/', [
  body('title')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  body('content')
    .trim()
    .isLength({ min: 1, max: 10000 })
    .withMessage('Content must be between 1 and 10000 characters'),
  body('category')
    .optional()
    .isIn(['personal', 'work', 'ideas', 'memories', 'thoughts', 'other'])
    .withMessage('Invalid category'),
  body('tags')
    .optional()
    .custom((value) => {
      if (!value) return true; // Allow null/undefined
      if (Array.isArray(value)) return true;
      if (typeof value === 'string') return true;
      throw new Error('Tags must be an array or string');
    }),
  body('isImportant')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null) return true;
      if (typeof value === 'boolean') return true;
      if (value === 'true' || value === 'false') return true;
      if (value === 0 || value === 1) return true;
      throw new Error('isImportant must be a boolean value');
    }),
  body('color')
    .optional()
    .custom((value) => {
      if (!value) return true; // Allow null/undefined
      if (typeof value === 'string' && /^#[0-9A-F]{6}$/i.test(value)) return true;
      throw new Error('Color must be a valid hex color');
    }),
  body('reminder')
    .optional()
    .custom((value) => {
      if (!value) return true; // Allow null/undefined
      if (typeof value === 'object') return true;
      throw new Error('Reminder must be an object');
    })
], validate, async (req, res) => {
  try {
    const { title, content, category, tags, isImportant, color, reminder } = req.body;
    
    // Process tags - convert string to array if needed
    let processedTags = [];
    if (tags) {
      if (Array.isArray(tags)) {
        processedTags = tags;
      } else if (typeof tags === 'string') {
        processedTags = tags.split(',').map(tag => tag.trim()).filter(tag => tag);
      }
    }
    
    // Process boolean values
    const processedIsImportant = typeof isImportant === 'boolean' ? isImportant : 
                                isImportant === 'true' || isImportant === 1 ? true : false;
    
    // Process reminder data
    let processedReminder = {
      enabled: false,
      date: null,
      time: null,
      message: null,
      isCompleted: false,
      completedAt: null
    };
    
    if (reminder && typeof reminder === 'object') {
      processedReminder.enabled = typeof reminder.enabled === 'boolean' ? reminder.enabled : 
                                  reminder.enabled === 'true' || reminder.enabled === 1 ? true : false;
      
      if (processedReminder.enabled) {
        processedReminder.date = reminder.date && reminder.date !== '' ? new Date(reminder.date) : null;
        processedReminder.time = reminder.time && reminder.time !== '' ? reminder.time : null;
        processedReminder.message = reminder.message && reminder.message !== '' ? reminder.message : null;
      }
    }
    
    const note = new Note({
      title,
      content,
      category: category || 'personal',
      tags: processedTags,
      isImportant: processedIsImportant,
      color: color || '#ffffff',
      reminder: processedReminder,
      user: req.user._id
    });
    
    await note.save();
    
    const populatedNote = await note.populate('user', 'name email');
    
    res.status(201).json({
      message: 'Note created successfully',
      note: populatedNote
    });
  } catch (error) {
    console.error('Create note error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/notes/:id
// @desc    Get a specific note by ID
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('user', 'name email');
    
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }
    
    res.json(note);
  } catch (error) {
    console.error('Get note error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Note not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/notes/:id
// @desc    Update a note
// @access  Private
router.put('/:id', [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  body('content')
    .optional()
    .trim()
    .isLength({ min: 1, max: 10000 })
    .withMessage('Content must be between 1 and 10000 characters'),
  body('category')
    .optional()
    .isIn(['personal', 'work', 'ideas', 'memories', 'thoughts', 'other'])
    .withMessage('Invalid category'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('isImportant')
    .optional()
    .isBoolean()
    .withMessage('isImportant must be a boolean'),
  body('color')
    .optional()
    .matches(/^#[0-9A-F]{6}$/i)
    .withMessage('Color must be a valid hex color'),
  body('reminder.enabled')
    .optional()
    .isBoolean()
    .withMessage('Reminder enabled must be a boolean'),
  body('reminder.date')
    .optional()
    .isISO8601()
    .withMessage('Reminder date must be a valid date'),
  body('reminder.time')
    .optional()
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Reminder time must be in HH:MM format'),
  body('reminder.message')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Reminder message cannot exceed 200 characters')
], validate, async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user._id
    });
    
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }
    
    // Update fields
    const updateFields = ['title', 'content', 'category', 'tags', 'isImportant', 'color'];
    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        note[field] = req.body[field];
      }
    });
    
    // Update reminder fields
    if (req.body.reminder) {
      if (req.body.reminder.enabled !== undefined) {
        note.reminder.enabled = req.body.reminder.enabled;
      }
      if (req.body.reminder.date !== undefined) {
        note.reminder.date = req.body.reminder.date;
      }
      if (req.body.reminder.time !== undefined) {
        note.reminder.time = req.body.reminder.time;
      }
      if (req.body.reminder.message !== undefined) {
        note.reminder.message = req.body.reminder.message;
      }
      if (req.body.reminder.isCompleted !== undefined) {
        note.reminder.isCompleted = req.body.reminder.isCompleted;
      }
    }
    
    await note.save();
    
    const updatedNote = await note.populate('user', 'name email');
    
    res.json({
      message: 'Note updated successfully',
      note: updatedNote
    });
  } catch (error) {
    console.error('Update note error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Note not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/notes/:id/reminder/complete
// @desc    Mark a reminder as completed
// @access  Private
router.put('/:id/reminder/complete', async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user._id
    });
    
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }
    
    if (!note.reminder.enabled) {
      return res.status(400).json({ message: 'Note does not have a reminder' });
    }
    
    await note.completeReminder();
    
    const updatedNote = await note.populate('user', 'name email');
    
    res.json({
      message: 'Reminder marked as completed',
      note: updatedNote
    });
  } catch (error) {
    console.error('Complete reminder error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Note not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// ===== Checklist Endpoints =====
// @route   POST /api/notes/:id/checklist
// @desc    Add a checklist item
// @access  Private
router.post('/:id/checklist', [
  body('text').trim().isLength({ min: 1, max: 200 }).withMessage('Checklist text is required and max 200 chars')
], validate, async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    note.checklist.push({ text: req.body.text });
    await note.save();
    const updated = await note.populate('user', 'name email');
    res.status(201).json({ message: 'Checklist item added', note: updated });
  } catch (error) {
    console.error('Add checklist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PATCH /api/notes/:id/checklist/:itemId
// @desc    Update a checklist item (text or completed)
// @access  Private
router.patch('/:id/checklist/:itemId', async (req, res) => {
  try {
    const { text, completed } = req.body;
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    const item = note.checklist.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Checklist item not found' });
    if (text !== undefined) item.text = text;
    if (typeof completed === 'boolean') {
      item.completed = completed;
      item.completedAt = completed ? new Date() : null;
    }
    await note.save();
    const updated = await note.populate('user', 'name email');
    res.json({ message: 'Checklist item updated', note: updated });
  } catch (error) {
    console.error('Update checklist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/notes/:id/checklist/:itemId
// @desc    Delete a checklist item
// @access  Private
router.delete('/:id/checklist/:itemId', async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    const item = note.checklist.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Checklist item not found' });
    item.deleteOne();
    await note.save();
    const updated = await note.populate('user', 'name email');
    res.json({ message: 'Checklist item deleted', note: updated });
  } catch (error) {
    console.error('Delete checklist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/notes/:id/archive
// @desc    Archive a note
// @access  Private
router.put('/:id/archive', async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user._id
    });
    
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }
    
    if (note.archived) {
      return res.status(400).json({ message: 'Note is already archived' });
    }
    
    await note.archive();
    
    const updatedNote = await note.populate('user', 'name email');
    
    res.json({
      message: 'Note archived successfully',
      note: updatedNote
    });
  } catch (error) {
    console.error('Archive note error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Note not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/notes/:id/unarchive
// @desc    Unarchive a note
// @access  Private
router.put('/:id/unarchive', async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user._id
    });
    
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }
    
    if (!note.archived) {
      return res.status(400).json({ message: 'Note is not archived' });
    }
    
    await note.unarchive();
    
    const updatedNote = await note.populate('user', 'name email');
    
    res.json({
      message: 'Note unarchived successfully',
      note: updatedNote
    });
  } catch (error) {
    console.error('Unarchive note error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Note not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/notes/:id
// @desc    Delete a note
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });
    
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }
    
    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Delete note error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Note not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
