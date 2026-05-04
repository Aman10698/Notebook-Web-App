import React, { useState, useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  X,
  BookOpen,
  Briefcase,
  Heart,
  Lightbulb,
  Star,
  Camera,
  Brain,
  FileText,
} from 'lucide-react';
import { NotesContext } from '../context/NotesContext';
import { AuthContext } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose, onCreateNote }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { notes, filters, setFilters, clearFilters } = useContext(NotesContext);
  const { user } = useContext(AuthContext);
  const [searchQuery, setSearchQuery] = useState(filters.search);

  const categories = [
    { id: 'all', name: 'All Notes', icon: BookOpen, color: 'text-gray-600 dark:text-gray-400' },
    { id: 'work', name: 'Work', icon: Briefcase, color: 'text-blue-600 dark:text-blue-400' },
    { id: 'personal', name: 'Personal', icon: Heart, color: 'text-pink-600 dark:text-pink-400' },
    { id: 'ideas', name: 'Ideas', icon: Lightbulb, color: 'text-yellow-600 dark:text-yellow-400' },
    { id: 'memories', name: 'Memories', icon: Camera, color: 'text-purple-600 dark:text-purple-400' },
    { id: 'thoughts', name: 'Thoughts', icon: Brain, color: 'text-green-600 dark:text-green-400' },
    { id: 'other', name: 'Other', icon: FileText, color: 'text-pink-600 dark:text-pink-400' },
  ];

  const isActive = (path) => location.pathname === path;

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters({ search: searchQuery });
  };

  const handleCategoryChange = (category) => {
    // Update filters and optionally navigate back to dashboard
    setFilters({ category });
    if (isOpen && onClose) onClose();
    if (location.pathname !== '/dashboard') navigate('/dashboard');
  };

  const handleClearFilters = () => {
    clearFilters();
    setSearchQuery('');
  };

  // removed view toggle (active/archived)

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 
        ${isOpen ? 'block' : 'hidden lg:block'}
        lg:fixed lg:inset-y-0 lg:left-0 lg:z-30
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex-shrink-0 flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Notes</h2>
            <button
              onClick={onClose}
              className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search */}
          <div className="flex-shrink-0 px-4 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch(e)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

            {/* Navigation links removed as requested */}
          {/* Category Filters */}
          <div className="flex-shrink-0 px-4 py-4 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Categories
            </h3>
            <div className="space-y-2">
              {categories.map((category) => {
                const Icon = category.icon;
                const isSelected = filters.category === category.id;
                
                return (
                  <button
                    key={category.id}
                    onClick={() => handleCategoryChange(category.id)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200 ${
                      isSelected
                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 shadow-md border border-blue-200 dark:border-blue-700'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <div className={`w-3 h-3 rounded-full ${
                      isSelected 
                        ? 'bg-blue-500 dark:bg-blue-400' 
                        : category.color.replace('text-', 'bg-')
                    }`} />
                    <Icon className={`w-4 h-4 ${
                      isSelected 
                        ? 'text-blue-600 dark:text-blue-400' 
                        : category.color
                    }`} />
                    <span className={`text-sm font-medium ${
                      isSelected 
                        ? 'text-blue-700 dark:text-blue-300' 
                        : category.color
                    }`}>
                      {category.name}
                    </span>
                  </button>
                );
              })}
            </div>
            
            {(filters.category !== 'all' || filters.search) && (
              <button
                onClick={handleClearFilters}
                className="w-full mt-3 px-3 py-2 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors duration-200"
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* User Info - Push to bottom */}
          <div className="flex-shrink-0 mt-auto px-4 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {user?.name || 'User'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {user?.email || 'user@example.com'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
