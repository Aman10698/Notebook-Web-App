import { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useNotes } from '../context/NotesContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Bell, 
  CheckCircle, 
  Clock, 
  Calendar, 
  ArrowLeft,
  Filter,
  Search
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import toast from 'react-hot-toast';
import { getTextColor, getSecondaryTextColor, getMutedTextColor } from '../utils/colors';
import ReminderBadge from '../components/ReminderBadge';
import LoadingCard from '../components/LoadingCard';

const Reminders = () => {
  const { reminders, completeReminder, loading } = useNotes();
  const { isDarkMode } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all'); // all, pending, completed, overdue

  const filteredReminders = reminders.filter(reminder => {
    const matchesSearch = reminder.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         reminder.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesFilter = true;
    if (filter === 'pending') {
      matchesFilter = reminder.reminder.enabled && !reminder.reminder.isCompleted && !isOverdue(reminder);
    } else if (filter === 'completed') {
      matchesFilter = reminder.reminder.isCompleted;
    } else if (filter === 'overdue') {
      matchesFilter = reminder.reminder.enabled && !reminder.reminder.isCompleted && isOverdue(reminder);
    }

    return matchesSearch && matchesFilter;
  });

  const isOverdue = (reminder) => {
    if (reminder.reminder.isCompleted) return false;
    const now = new Date();
    const reminderDate = new Date(reminder.reminder.date);
    if (reminder.reminder.time) {
      const [hours, minutes] = reminder.reminder.time.split(':');
      reminderDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    }
    return now > reminderDate;
  };

  const handleCompleteReminder = async (reminderId) => {
    const result = await completeReminder(reminderId);
    if (result.success) {
      toast.success('Reminder marked as completed!');
    } else {
      toast.error(result.message);
    }
  };

  const getReminderDateTime = (reminder) => {
    const date = new Date(reminder.reminder.date);
    const dateStr = format(date, 'MMM dd, yyyy');
    const timeStr = reminder.reminder.time || 'No time set';
    return { date: dateStr, time: timeStr };
  };

  const handleExportICS = async () => {
    try {
      const res = await axios.get('/api/calendar.ics', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/calendar' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'notes-calendar.ics');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      toast.error('Failed to export calendar');
    }
  };

  if (loading) {
    return (
      <div className="w-full">
        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <Link
              to="/dashboard"
              className="inline-flex items-center space-x-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mb-6"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </Link>
            
            <div className="text-center">
              <h1 className={`text-4xl md:text-5xl font-bold mb-4 ${getTextColor(isDarkMode)}`}>
                Reminders
              </h1>
              <p className={`text-xl ${getSecondaryTextColor(isDarkMode)} max-w-3xl mx-auto`}>
                Stay on top of your important tasks and deadlines
              </p>
            </div>
          </div>

          {/* Loading Cards */}
          <div className="space-y-4">
            {[...Array(5)].map((_, index) => (
              <div key={index} className="animate-fade-in-up" style={{ animationDelay: `${index * 0.1}s` }}>
                <LoadingCard />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/dashboard"
            className="inline-flex items-center space-x-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </Link>
          
          <div className="text-center">
            <h1 className={`text-4xl md:text-5xl font-bold mb-4 ${getTextColor(isDarkMode)}`}>
              Reminders
            </h1>
            <p className={`text-xl ${getSecondaryTextColor(isDarkMode)} max-w-3xl mx-auto`}>
              Stay on top of your important tasks and deadlines
            </p>
            <div className="mt-4">
              <button
                onClick={handleExportICS}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
              >
                Export Calendar (.ics)
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 text-center">
            <Bell className="h-8 w-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
            <h3 className={`text-2xl font-bold ${getTextColor(isDarkMode)}`}>{reminders.length}</h3>
            <p className={`text-sm ${getSecondaryTextColor(isDarkMode)}`}>Total Reminders</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 text-center">
            <Clock className="h-8 w-8 text-yellow-600 dark:text-yellow-400 mx-auto mb-2" />
            <h3 className={`text-2xl font-bold ${getTextColor(isDarkMode)}`}>
              {reminders.filter(r => r.reminder.enabled && !r.reminder.isCompleted && !isOverdue(r)).length}
            </h3>
            <p className={`text-sm ${getSecondaryTextColor(isDarkMode)}`}>Pending</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 text-center">
            <Bell className="h-8 w-8 text-red-600 dark:text-red-400 mx-auto mb-2" />
            <h3 className={`text-2xl font-bold ${getTextColor(isDarkMode)}`}>
              {reminders.filter(r => r.reminder.enabled && !r.reminder.isCompleted && isOverdue(r)).length}
            </h3>
            <p className={`text-sm ${getSecondaryTextColor(isDarkMode)}`}>Overdue</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 text-center">
            <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400 mx-auto mb-2" />
            <h3 className={`text-2xl font-bold ${getTextColor(isDarkMode)}`}>
              {reminders.filter(r => r.reminder.isCompleted).length}
            </h3>
            <p className={`text-sm ${getSecondaryTextColor(isDarkMode)}`}>Completed</p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Search reminders..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-gray-400 dark:text-gray-500" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Reminders</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Reminders List */}
        <div className="space-y-4">
          {filteredReminders.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="h-16 w-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
              <h3 className={`text-xl font-semibold mb-2 ${getTextColor(isDarkMode)}`}>
                No reminders found
              </h3>
              <p className={`${getSecondaryTextColor(isDarkMode)}`}>
                {searchQuery || filter !== 'all' 
                  ? 'Try adjusting your search or filter criteria'
                  : 'Create your first reminder by adding one to a note'
                }
              </p>
            </div>
          ) : (
            filteredReminders.map((reminder) => {
              const { date, time } = getReminderDateTime(reminder);
              const overdue = isOverdue(reminder);
              
              return (
                <div
                  key={reminder._id}
                  className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-all hover:shadow-md ${
                    overdue && !reminder.reminder.isCompleted ? 'border-red-300 dark:border-red-600' : ''
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <Link
                          to={`/notes/${reminder._id}`}
                          className={`text-lg font-semibold hover:text-blue-600 dark:hover:text-blue-400 transition-colors ${getTextColor(isDarkMode)}`}
                        >
                          {reminder.title}
                        </Link>
                        <ReminderBadge reminder={reminder.reminder} />
                      </div>
                      
                      <p className={`text-sm mb-3 line-clamp-2 ${getSecondaryTextColor(isDarkMode)}`}>
                        {reminder.content}
                      </p>
                      
                      <div className="flex items-center space-x-4 text-xs">
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-3 w-3" />
                          <span className={getMutedTextColor(isDarkMode)}>{date}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-3 w-3" />
                          <span className="text-gray-500 dark:text-gray-400">{time}</span>
                        </div>
                        {reminder.reminder.message && (
                          <div className="flex items-center space-x-1">
                            <span className={getMutedTextColor(isDarkMode)}>
                              "{reminder.reminder.message}"
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {!reminder.reminder.isCompleted && (
                      <button
                        onClick={() => handleCompleteReminder(reminder._id)}
                        className="ml-4 p-2 text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                        title="Mark as completed"
                      >
                        <CheckCircle className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Reminders;
