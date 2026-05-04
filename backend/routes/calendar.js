const express = require('express');
const auth = require('../middleware/auth');
const Note = require('../models/Note');
const { createEvents } = require('ics');

const router = express.Router();

router.use(auth);

// GET /api/calendar.ics - export user's reminders as ICS
router.get('/calendar.ics', async (req, res) => {
  try {
    const notes = await Note.find({
      user: req.user._id,
      archived: { $ne: true },
      'reminder.enabled': true,
      'reminder.date': { $ne: null }
    }).sort({ 'reminder.date': 1 });

    const events = notes.map(n => {
      const date = new Date(n.reminder.date);
      if (n.reminder.time) {
        const [h, m] = n.reminder.time.split(':').map(Number);
        date.setHours(h, m, 0, 0);
      }
      return {
        title: n.title,
        description: n.reminder.message || n.content?.slice(0, 200) || '',
        start: [date.getFullYear(), date.getMonth() + 1, date.getDate(), date.getHours(), date.getMinutes()],
        duration: { minutes: 30 },
        status: 'CONFIRMED',
      };
    });

    createEvents(events, (error, value) => {
      if (error) {
        console.error('ICS create error:', error);
        return res.status(500).json({ message: 'Failed to generate calendar' });
      }
      res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="notes-calendar.ics"');
      return res.send(value);
    });
  } catch (err) {
    console.error('Calendar export error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
