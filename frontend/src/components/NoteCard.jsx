import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Tag, Star, Edit, Trash2, Archive, ArchiveRestore } from 'lucide-react';
import { format } from 'date-fns';
import ReminderBadge from './ReminderBadge';

const NoteCard = ({ note, index, onEdit, onDelete, onArchive, onUnarchive }) => {
  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy');
    } catch {
      return 'Invalid date';
    }
  };

  const formatTime = (timeString) => {
    try {
      return format(new Date(`2000-01-01T${timeString}`), 'h:mm a');
    } catch {
      return 'Invalid time';
    }
  };

  return (
    <div 
      className={`note-card bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-2xl transition-all duration-500 ease-smooth group animate-fade-in-up ${
        note.archived ? 'opacity-75 bg-gray-50 dark:bg-gray-900' : ''
      }`}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-all duration-300 ease-smooth">
              {note.title}
            </h3>
            {note.archived && (
              <span className="inline-flex items-center space-x-1 px-2 py-1 mt-2 bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 text-xs rounded-full">
                <Archive className="w-3 h-3" />
                <span>Archived</span>
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {note.isImportant && (
              <Star className="w-5 h-5 text-yellow-500 fill-current animate-bounce-in" />
            )}
            <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-all duration-300 ease-smooth">
              <button
                onClick={() => onEdit(note)}
                className="p-2 text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-300 ease-smooth hover:scale-110 hover:rotate-12"
                title="Edit note"
              >
                <Edit className="w-4 h-4" />
              </button>
              {note.archived ? (
                <button
                  onClick={() => onUnarchive && onUnarchive(note._id)}
                  className="p-2 text-gray-500 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-all duration-300 ease-smooth hover:scale-110 hover:rotate-12"
                  title="Unarchive note"
                >
                  <ArchiveRestore className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => onArchive && onArchive(note._id)}
                  className="p-2 text-gray-500 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-lg transition-all duration-300 ease-smooth hover:scale-110 hover:rotate-12"
                  title="Archive note"
                >
                  <Archive className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => onDelete(note._id)}
                className="p-2 text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all duration-300 ease-smooth hover:scale-110 hover:rotate-12"
                title="Delete note"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        
        <p className="text-gray-600 dark:text-gray-300 line-clamp-3 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-all duration-300 ease-smooth">
          {note.content}
        </p>
      </div>

      {/* Footer */}
      <div className="p-6 bg-gray-50 dark:bg-gray-700/50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center space-x-1 animate-fade-in-left">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(note.createdAt)}</span>
            </div>
            {note.reminder?.enabled && (
              <div className="flex items-center space-x-1 animate-fade-in-left animate-stagger-1">
                <Clock className="w-4 h-4" />
                <span>{formatTime(note.reminder.time)}</span>
              </div>
            )}
          </div>
          
          <span className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-300 ease-smooth hover:scale-105 ${
            note.category === 'work' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
            note.category === 'personal' ? 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300' :
            note.category === 'ideas' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
            note.category === 'important' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
            'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
          }`}>
            {note.category}
          </span>
        </div>

        {/* Tags */}
        {note.tags && note.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4 animate-fade-in-up animate-stagger-2">
            {note.tags.map((tag, tagIndex) => (
              <span
                key={tagIndex}
                className="inline-flex items-center space-x-1 px-2 py-1 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 text-xs rounded-full transition-all duration-300 ease-smooth hover:scale-105 hover:bg-gray-300 dark:hover:bg-gray-500"
              >
                <Tag className="w-3 h-3" />
                <span>{tag}</span>
              </span>
            ))}
          </div>
        )}

        {/* Reminder Badge */}
        {note.reminder?.enabled && (
          <div className="animate-fade-in-up animate-stagger-3">
            <ReminderBadge reminder={note.reminder} />
          </div>
        )}

        {/* View Details Link */}
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
          <Link
            to={`/notes/${note._id}`}
            className="inline-flex items-center space-x-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-all duration-300 ease-smooth hover:translate-x-1 group/link"
          >
            <span>View Details</span>
            <span className="transform transition-transform duration-300 ease-smooth group-hover/link:translate-x-1">
              →
            </span>
          </Link>
        </div>
      </div>

      {/* Hover Effects */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-all duration-500 ease-smooth rounded-xl pointer-events-none" />
    </div>
  );
};

export default NoteCard;
