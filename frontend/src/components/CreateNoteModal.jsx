import React, { useState, useEffect, useContext } from 'react';
import { X, Plus, Tag, Star, Palette, Bell, Mic, MicOff } from 'lucide-react';
import { NotesContext } from '../context/NotesContext';
import { AuthContext } from '../context/AuthContext';
import ReminderModal from './ReminderModal';

const CreateNoteModal = ({ open, onClose, editingNote = null }) => {
  const { createNote, updateNote } = useContext(NotesContext);
  const { user } = useContext(AuthContext);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recognitionRef, setRecognitionRef] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'personal',
    tags: '',
    isImportant: false,
    color: '#fbbf24',
    reminder: {
      enabled: false,
      date: '',
      time: '',
      message: ''
    }
  });

  const colors = [
    { name: 'Yellow', value: '#fbbf24', bg: 'bg-yellow-400', border: 'border-yellow-400' },
    { name: 'Blue', value: '#3b82f6', bg: 'bg-blue-500', border: 'border-blue-500' },
    { name: 'Green', value: '#10b981', bg: 'bg-green-500', border: 'border-green-500' },
    { name: 'Purple', value: '#8b5cf6', bg: 'bg-purple-500', border: 'border-purple-500' },
    { name: 'Pink', value: '#ec4899', bg: 'bg-pink-500', border: 'border-pink-500' },
    { name: 'Red', value: '#ef4444', bg: 'bg-red-500', border: 'border-red-500' },
    { name: 'Orange', value: '#f97316', bg: 'bg-orange-500', border: 'border-orange-500' },
    { name: 'Teal', value: '#14b8a6', bg: 'bg-teal-500', border: 'border-teal-500' }
  ];

  useEffect(() => {
    if (editingNote) {
      setFormData({
        title: editingNote.title || '',
        content: editingNote.content || '',
        category: editingNote.category || 'personal',
        tags: editingNote.tags ? editingNote.tags.join(', ') : '',
        isImportant: editingNote.isImportant || false,
        color: editingNote.color || '#fbbf24',
        reminder: editingNote.reminder || {
          enabled: false,
          date: '',
          time: '',
          message: ''
        }
      });
      setSelectedColor(editingNote.color || '#fbbf24');
    } else {
      // Set default color based on theme
      const isDark = document.documentElement.classList.contains('dark');
      const defaultColor = isDark ? '#6b7280' : '#fbbf24';
      setFormData(prev => ({ ...prev, color: defaultColor }));
      setSelectedColor(defaultColor);
    }
  }, [editingNote]);

  // Voice-to-Text using Web Speech API
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return; // not supported
    const rec = new SpeechRecognition();
    rec.lang = 'en-US';
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      if (transcript) {
        setFormData(prev => ({ ...prev, content: (prev.content + ' ' + transcript).trim() }));
      }
    };
    rec.onend = () => setIsRecording(false);
    setRecognitionRef(rec);
    return () => {
      try { rec.abort(); } catch {}
    };
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef) return;
    if (isRecording) {
      try { recognitionRef.stop(); } catch {}
      setIsRecording(false);
    } else {
      try { recognitionRef.start(); setIsRecording(true); } catch {}
    }
  };

  const handleColorSelect = (color) => {
    setSelectedColor(color);
    setFormData(prev => ({ ...prev, color }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Clean up the reminder data before sending
    const cleanReminder = {
      enabled: formData.reminder.enabled || false,
      date: formData.reminder.enabled && formData.reminder.date ? formData.reminder.date : null,
      time: formData.reminder.enabled && formData.reminder.time ? formData.reminder.time : null,
      message: formData.reminder.enabled && formData.reminder.message ? formData.reminder.message : null
    };
    
    const noteData = {
      title: formData.title.trim(),
      content: formData.content.trim(),
      category: formData.category,
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
      isImportant: Boolean(formData.isImportant),
      color: formData.color,
      reminder: cleanReminder
    };

    console.log('Sending note data:', noteData);

    try {
      if (editingNote) {
        const result = await updateNote(editingNote._id, noteData);
        if (result.success) {
          console.log('Note updated successfully');
          handleClose();
        } else {
          console.error('Failed to update note:', result.message);
          alert('Failed to update note: ' + result.message);
        }
      } else {
        const result = await createNote(noteData);
        if (result.success) {
          console.log('Note created successfully');
          handleClose();
        } else {
          console.error('Failed to create note:', result.message);
          alert('Failed to create note: ' + result.message);
        }
      }
    } catch (error) {
      console.error('Error saving note:', error);
      alert('Error saving note: ' + (error.message || 'Unknown error'));
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      content: '',
      category: 'personal',
      tags: '',
      isImportant: false,
      color: '#fbbf24',
      reminder: {
        enabled: false,
        date: '',
        time: '',
        message: ''
      }
    });
    setSelectedColor('#fbbf24');
    onClose();
  };

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
          {/* Background overlay */}
          <div
            className="fixed inset-0 bg-black/50 dark:bg-black/70 transition-opacity"
            onClick={handleClose}
          />

          {/* Modal */}
          <div className="inline-block align-bottom bg-white dark:bg-gray-900 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full border border-gray-200 dark:border-gray-700">
            <div className="bg-white dark:bg-gray-900 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                  {editingNote ? 'Edit Note' : 'Create New Note'}
                </h3>
                <button
                  onClick={handleClose}
                  className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Title */}
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    id="title"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white transition-colors"
                    placeholder="Enter note title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    required
                  />
                </div>

                {/* Content */}
                <div>
                  <label htmlFor="content" className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                    Content *
                  </label>
                  <textarea
                    id="content"
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white resize-none transition-colors"
                    placeholder="Write your note content..."
                    value={formData.content}
                    onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                    required
                  />
                  {/* Voice to text controls */}
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={toggleRecording}
                      disabled={!recognitionRef}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border ${isRecording ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border-red-200 dark:border-red-700' : 'bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-600'}`}
                      title={recognitionRef ? (isRecording ? 'Stop recording' : 'Start recording') : 'Voice input not supported in this browser'}
                    >
                      {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                      <span>{isRecording ? 'Stop Recording' : 'Voice to Text'}</span>
                    </button>
                  </div>
                </div>

                {/* Basic Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Category */}
                  <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                      Category
                    </label>
                    <select
                      id="category"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white transition-colors"
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                    >
                      <option value="personal">Personal</option>
                      <option value="work">Work</option>
                      <option value="ideas">Ideas</option>
                      <option value="memories">Memories</option>
                      <option value="thoughts">Thoughts</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {/* Tags */}
                  <div>
                    <label htmlFor="tags" className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                      Tags
                    </label>
                    <input
                      type="text"
                      id="tags"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white transition-colors"
                      placeholder="tag1, tag2, tag3"
                      value={formData.tags}
                      onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                    />
                  </div>
                </div>

                {/* Color Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                    Note Color
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((color) => (
                      <button
                        key={color.value}
                        type="button"
                        onClick={() => handleColorSelect(color.value)}
                        className={`w-8 h-8 rounded-full border-2 transition-all ${
                          selectedColor === color.value
                            ? 'border-gray-800 dark:border-white scale-110'
                            : 'border-gray-300 dark:border-gray-600 hover:scale-105'
                        }`}
                        style={{ backgroundColor: color.value }}
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Category Color Preview */}
                <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      Category Color: {formData.category}
                    </span>
                    <div 
                      className="w-6 h-6 rounded-full border-2 border-gray-300 dark:border-gray-600"
                      style={{ backgroundColor: selectedColor }}
                    />
                  </div>
                </div>

                {/* Advanced Options Toggle */}
                <button
                  type="button"
                  onClick={() => setIsReminderModalOpen(true)}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center space-x-1 transition-colors p-2 rounded-md hover:bg-blue-50 dark:hover:bg-blue-900/20"
                >
                  <span>Set Reminder</span>
                  <Bell className="h-4 w-4" />
                </button>

                {/* Advanced Options */}
                {isReminderModalOpen && (
                  <ReminderModal
                    open={isReminderModalOpen}
                    onClose={() => setIsReminderModalOpen(false)}
                    reminder={formData.reminder}
                    onSave={(reminder) => {
                      setFormData(prev => ({ ...prev, reminder }));
                      setIsReminderModalOpen(false);
                    }}
                  />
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
                    {editingNote ? 'Update Note' : 'Create Note'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CreateNoteModal;
