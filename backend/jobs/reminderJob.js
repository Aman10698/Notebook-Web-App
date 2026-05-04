const cron = require('node-cron');
const Note = require('../models/Note');
const { sendMail } = require('../services/mailer');

function getReminderDateTime(note) {
  const date = new Date(note.reminder.date);
  if (note.reminder.time) {
    const [h, m] = note.reminder.time.split(':').map(Number);
    date.setHours(h, m, 0, 0);
  }
  return date;
}

async function processReminders() {
  const now = new Date();
  try {
    const notes = await Note.find({
      'reminder.enabled': true,
      'reminder.isCompleted': { $ne: true },
      archived: { $ne: true },
      user: { $exists: true }
    }).populate('user', 'email name');

    for (const note of notes) {
      if (!note.user?.email || !note.reminder?.date) continue;
      const dueAt = getReminderDateTime(note);
      if (now >= dueAt) {
        // avoid duplicate notifications: send once per day
        const alreadyNotifiedToday = note.reminder.notifiedAt && (now - note.reminder.notifiedAt) < 24*60*60*1000;
        if (alreadyNotifiedToday) continue;

        const subject = `Reminder: ${note.title}`;
        const text = note.reminder.message || note.content?.slice(0, 200) || 'You have a due reminder.';
        try {
          await sendMail({ to: note.user.email, subject, text });
          note.reminder.notifiedAt = now;
          await note.save();
        } catch (err) {
          console.error('Send reminder mail error:', err.message);
        }
      }
    }
  } catch (err) {
    console.error('Reminder job error:', err);
  }
}

function startReminderJob() {
  const schedule = process.env.REMINDER_CRON || '* * * * *'; // every minute
  cron.schedule(schedule, processReminders, { timezone: process.env.TZ || 'UTC' });
  console.log(`Reminder job scheduled with cron: ${schedule}`);
}

module.exports = { startReminderJob };
