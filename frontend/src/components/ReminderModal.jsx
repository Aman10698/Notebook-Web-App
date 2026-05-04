import { useState } from 'react';
import { X, Bell, Calendar, Clock, MessageSquare } from 'lucide-react';

const ReminderModal = ({ open, onClose, reminder, onSave }) => {
  const [formData, setFormData] = useState({
    enabled: reminder?.enabled || false,
    date: reminder?.date ? new Date(reminder.date).toISOString().split('T')[0] : '',
    time: reminder?.time || '',
    message: reminder?.message || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (formData.enabled && (!formData.date || !formData.time)) {
      alert('Please select both date and time for the reminder');
      return;
    }

    const reminderData = {
      enabled: formData.enabled,
      date: formData.enabled && formData.date ? new Date(formData.date + 'T' + formData.time).toISOString() : null,
      time: formData.enabled ? formData.time : null,
      message: formData.enabled ? formData.message : null,
      isCompleted: false,
      completedAt: null
    };

    onSave(reminderData);
    onClose();
  };

  const handleClose = () => {
    setFormData({
      enabled: reminder?.enabled || false,
      date: reminder?.date ? new Date(reminder.date).toISOString().split('T')[0] : '',
      time: reminder?.time || '',
      message: reminder?.message || ''
    });
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div
          className="fixed inset-0 bg-black/50 dark:bg-black/70 transition-opacity"
          onClick={handleClose}
        />

        {/* Modal */}
        <div className="inline-block align-bottom bg-white dark:bg-gray-900 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-gray-200 dark:border-gray-700">
          <div className="bg-white dark:bg-gray-900 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Bell className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                  Set Reminder
                </h3>
              </div>
              <button
                onClick={handleClose}
                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Enable Reminder */}
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="enabled"
                  checked={formData.enabled}
                  onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                />
                <label htmlFor="enabled" className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Enable Reminder
                </label>
              </div>

              {formData.enabled && (
                <>
                  {/* Date */}
                  <div>
                    <label htmlFor="date" className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-200">
                      <Calendar className="inline h-4 w-4 mr-1 text-gray-600 dark:text-gray-400" />
                      Date
                    </label>
                    <input
                      type="date"
                      id="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white transition-colors"
                      required
                    />
                  </div>

                  {/* Time */}
                  <div>
                    <label htmlFor="time" className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-200">
                      <Clock className="inline h-4 w-4 mr-1 text-gray-600 dark:text-gray-400" />
                      Time
                    </label>
                    <input
                      type="time"
                      id="time"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white transition-colors"
                      required
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-200">
                      <MessageSquare className="inline h-4 w-4 mr-1 text-gray-600 dark:text-gray-400" />
                      Reminder Message (Optional)
                    </label>
                    <textarea
                      id="message"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Add a custom message for this reminder..."
                      rows={3}
                      maxLength={200}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white resize-none transition-colors"
                    />
                    <p className="text-xs mt-1 text-gray-500 dark:text-gray-400">
                      {formData.message.length}/200 characters
                    </p>
                  </div>
                </>
              )}

              {/* Submit Button */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                >
                  {reminder?.enabled ? 'Update Reminder' : 'Set Reminder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReminderModal;
