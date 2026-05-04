const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
    trim: true,
    maxlength: [10000, 'Content cannot exceed 10000 characters']
  },
  category: {
    type: String,
    enum: ['personal', 'work', 'ideas', 'memories', 'thoughts', 'other'],
    default: 'personal'
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [20, 'Tag cannot exceed 20 characters']
  }],
  isImportant: {
    type: Boolean,
    default: false
  },
  archived: {
    type: Boolean,
    default: false
  },
  archivedAt: {
    type: Date,
    default: null
  },
  color: {
    type: String,
    default: '#ffffff'
  },
  reminder: {
    enabled: {
      type: Boolean,
      default: false
    },
    date: {
      type: Date,
      default: null
    },
    time: {
      type: String,
      default: null
    },
    message: {
      type: String,
      trim: true,
      maxlength: [200, 'Reminder message cannot exceed 200 characters'],
      default: null
    },
    isCompleted: {
      type: Boolean,
      default: false
    },
    completedAt: {
      type: Date,
      default: null
    },
    notifiedAt: {
      type: Date,
      default: null
    }
  },
  checklist: [
    {
      _id: {
        type: mongoose.Schema.Types.ObjectId,
        default: () => new mongoose.Types.ObjectId()
      },
      text: {
        type: String,
        required: true,
        trim: true,
        maxlength: [200, 'Checklist item cannot exceed 200 characters']
      },
      completed: {
        type: Boolean,
        default: false
      },
      createdAt: {
        type: Date,
        default: Date.now
      },
      completedAt: {
        type: Date,
        default: null
      }
    }
  ],
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index for better query performance
noteSchema.index({ user: 1, createdAt: -1 });
noteSchema.index({ user: 1, category: 1 });
noteSchema.index({ user: 1, tags: 1 });
noteSchema.index({ user: 1, archived: 1 });
noteSchema.index({ user: 1, 'reminder.enabled': 1, 'reminder.date': 1 });
noteSchema.index({ user: 1, 'checklist.completed': 1 });

// Method to get note without sensitive fields
noteSchema.methods.toJSON = function() {
  const note = this.toObject();
  return note;
};

// Method to check if reminder is due
noteSchema.methods.isReminderDue = function() {
  if (!this.reminder.enabled || this.reminder.isCompleted) {
    return false;
  }
  
  const now = new Date();
  const reminderDateTime = new Date(this.reminder.date);
  
  if (this.reminder.time) {
    const [hours, minutes] = this.reminder.time.split(':');
    reminderDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  }
  
  return now >= reminderDateTime;
};

// Method to mark reminder as completed
noteSchema.methods.completeReminder = function() {
  this.reminder.isCompleted = true;
  this.reminder.completedAt = new Date();
  return this.save();
};

// Method to archive note
noteSchema.methods.archive = function() {
  this.archived = true;
  this.archivedAt = new Date();
  return this.save();
};

// Method to unarchive note
noteSchema.methods.unarchive = function() {
  this.archived = false;
  this.archivedAt = null;
  return this.save();
};

// Virtual: checklist progress
noteSchema.virtual('checklistStats').get(function() {
  const total = Array.isArray(this.checklist) ? this.checklist.length : 0;
  const completed = total > 0 ? this.checklist.filter(i => i.completed).length : 0;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { total, completed, percent };
});

module.exports = mongoose.model('Note', noteSchema);
