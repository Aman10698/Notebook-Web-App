import { Bell, CheckCircle, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useTheme } from '../context/ThemeContext';

const ReminderBadge = ({ reminder }) => {
  const { isDarkMode } = useTheme();

  if (!reminder || !reminder.enabled) {
    return null;
  }

  const isOverdue = () => {
    if (reminder.isCompleted) return false;
    const now = new Date();
    const reminderDate = new Date(reminder.date);
    if (reminder.time) {
      const [hours, minutes] = reminder.time.split(':');
      reminderDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    }
    return now > reminderDate;
  };

  const getReminderStatus = () => {
    if (reminder.isCompleted) {
      return {
        icon: <CheckCircle className="h-3 w-3 transition-all duration-300 ease-in-out transform hover:scale-110" />,
        text: 'Completed',
        className: 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300 border-green-200 dark:border-green-700 hover:bg-green-200 dark:hover:bg-green-900/30'
      };
    }

    if (isOverdue()) {
      return {
        icon: <Bell className="h-3 w-3 transition-all duration-300 ease-in-out transform hover:scale-110 animate-pulse-slow" />,
        text: 'Overdue',
        className: 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-300 border-red-200 dark:border-red-700 hover:bg-red-200 dark:hover:bg-red-900/30 animate-pulse-slow'
      };
    }

    return {
      icon: <Clock className="h-3 w-3 transition-all duration-300 ease-in-out transform hover:scale-110" />,
      text: formatDistanceToNow(new Date(reminder.date), { addSuffix: true }),
      className: 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-700 hover:bg-blue-200 dark:hover:bg-blue-900/30'
    };
  };

  const status = getReminderStatus();

  return (
    <div className={`reminder-badge inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium border transition-all duration-300 ease-in-out transform hover:scale-110 hover:shadow-md ${status.className}`}>
      {status.icon}
      <span className="transition-all duration-300 ease-in-out">{status.text}</span>
    </div>
  );
};

export default ReminderBadge;
