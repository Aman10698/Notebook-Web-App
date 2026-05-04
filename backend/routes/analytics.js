const express = require('express');
const auth = require('../middleware/auth');
const Note = require('../models/Note');

const router = express.Router();

router.use(auth);

// GET /api/analytics/summary
router.get('/summary', async (req, res) => {
  try {
    const userId = req.user._id;

    const [countsByCategory, remindersStats, archivedCounts, recentActivity] = await Promise.all([
      Note.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      Note.aggregate([
        { $match: { user: userId, 'reminder.enabled': true } },
        { $group: {
          _id: null,
          total: { $sum: 1 },
          completed: { $sum: { $cond: ['$reminder.isCompleted', 1, 0] } }
        } }
      ]),
      Note.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$archived', count: { $sum: 1 } } }
      ]),
      Note.aggregate([
        { $match: { user: userId, createdAt: { $gte: new Date(Date.now() - 7*24*60*60*1000) } } },
        { $project: { day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } } } },
        { $group: { _id: '$day', count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ])
    ]);

    // Checklist progress average
    const checklistAgg = await Note.aggregate([
      { $match: { user: userId } },
      { $project: {
        total: { $size: { $ifNull: ['$checklist', []] } },
        completed: {
          $size: {
            $filter: {
              input: { $ifNull: ['$checklist', []] },
              as: 'item',
              cond: { $eq: ['$$item.completed', true] }
            }
          }
        }
      } },
      { $group: {
        _id: null,
        avgProgress: { $avg: { $cond: [{ $gt: ['$total', 0] }, { $divide: ['$completed', '$total'] }, 0] } }
      } }
    ]);

    res.json({
      countsByCategory,
      reminders: remindersStats[0] || { total: 0, completed: 0 },
      archived: archivedCounts.reduce((acc, cur) => { acc[cur._id ? 'archived' : 'active'] = cur.count; return acc; }, { active: 0, archived: 0 }),
      recentActivity,
      checklist: { avgProgress: checklistAgg[0]?.avgProgress || 0 }
    });
  } catch (err) {
    console.error('Analytics summary error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
