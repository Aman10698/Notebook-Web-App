import React, { useState, useContext, useEffect } from 'react';
import { Plus, Search, Filter, Brain } from 'lucide-react';
import { NotesContext } from '../context/NotesContext';
import { ThemeContext } from '../context/ThemeContext';
import NoteCard from '../components/NoteCard';
import LoadingCard from '../components/LoadingCard';
import CreateNoteModal from '../components/CreateNoteModal';

const Dashboard = () => {
  const { notes, archivedNotes, loading, filters, setFilters, fetchNotes, deleteNote, archiveNote, unarchiveNote, ai, semanticSearch } = useContext(NotesContext);
  const { isDarkMode, enableDarkMode, enableLightMode } = useContext(ThemeContext);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [editingNote, setEditingNote] = useState(null);
  const [localSearchTerm, setLocalSearchTerm] = useState(filters.search || '');
  const [semanticQuery, setSemanticQuery] = useState('');
  const [showSemantic, setShowSemantic] = useState(false);

  // Use the notes from context directly - they are already filtered by the context
  const currentNotes = filters.archived ? archivedNotes : notes;
  const sortedNotes = [...currentNotes].sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];
    
    if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
      aValue = new Date(aValue);
      bValue = new Date(bValue);
    }
    
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const handleEditNote = (note) => {
    setEditingNote(note);
    setIsCreateModalOpen(true);
  };

  const handleDeleteNote = async (noteId) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await deleteNote(noteId);
      } catch (error) {
        console.error('Error deleting note:', error);
      }
    }
  };

  const handleArchiveNote = async (noteId) => {
    try {
      const result = await archiveNote(noteId);
      if (!result.success) {
        console.error('Error archiving note:', result.message);
      }
    } catch (error) {
      console.error('Error archiving note:', error);
    }
  };

  const handleUnarchiveNote = async (noteId) => {
    try {
      const result = await unarchiveNote(noteId);
      if (!result.success) {
        console.error('Error unarchiving note:', result.message);
      }
    } catch (error) {
      console.error('Error unarchiving note:', error);
    }
  };

  const handleCloseModal = () => {
    setIsCreateModalOpen(false);
    setEditingNote(null);
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters({ search: localSearchTerm });
  };

  const handleSemanticSearch = async (e) => {
    e.preventDefault();
    if (!semanticQuery.trim()) return;
    await semanticSearch(semanticQuery.trim(), { archived: filters.archived, limit: 20 });
    setShowSemantic(true);
  };

  const clearSemantic = () => {
    setShowSemantic(false);
    setSemanticQuery('');
  };

  // Update local search term when filters change
  useEffect(() => {
    setLocalSearchTerm(filters.search || '');
  }, [filters.search]);



  const handleCategoryFilter = (category) => {
    setFilters({ category });
  };

  return (
    <div className="page-transition animate-fade-in-up">
      {/* Header */}
      <div className="mb-8 animate-fade-in-up stagger-1">
        <h1 className="text-3xl md:text-4xl font-bold mb-2 text-gray-900 dark:text-white">
          {filters.archived ? 'Archived Notes' : 'My Notes'}
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          {filters.archived ? 'Browse your archived notes' : 'Organize your thoughts, ideas, and memories'}
        </p>
      </div>

      {/* Search and Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8 animate-fade-in-up stagger-2">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 h-5 w-5 transition-all duration-300 ease-in-out" />
              <input
                type="text"
                placeholder="Search notes..."
                value={localSearchTerm}
                onChange={(e) => setLocalSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 ease-smooth focus:scale-105"
              />
            </form>
          </div>

          {/* Semantic Search */}
          <div className="flex-1">
            <form onSubmit={handleSemanticSearch} className="relative">
              <Brain className="absolute left-3 top-1/2 transform -translate-y-1/2 text-purple-500 h-5 w-5" />
              <input
                type="text"
                placeholder="Semantic search (find by meaning)..."
                value={semanticQuery}
                onChange={(e) => setSemanticQuery(e.target.value)}
                className="w-full pl-10 pr-28 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                type="submit"
                disabled={ai.searching}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 text-sm rounded-md bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50"
              >
                {ai.searching ? 'Searching…' : 'Search'}
              </button>
            </form>
          </div>

          {/* Sort */}
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-gray-400 dark:text-gray-500 transition-all duration-300 ease-in-out" />
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [sort, order] = e.target.value.split('-');
                handleSort(sort);
              }}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 ease-in-out transform hover:scale-105 focus:scale-105"
            >
              <option value="createdAt-desc">Newest First</option>
              <option value="createdAt-asc">Oldest First</option>
              <option value="updatedAt-desc">Recently Updated</option>
              <option value="title-asc">Title A-Z</option>
              <option value="title-desc">Title Z-A</option>
            </select>
          </div>

          {/* Create Note Button */}
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg flex items-center space-x-2 transition-all duration-300 ease-in-out transform hover:scale-105 active:scale-95 hover:shadow-xl"
          >
            <Plus className="h-5 w-5 transition-all duration-300 ease-in-out transform group-hover:rotate-90" />
            <span>New Note</span>
          </button>
        </div>
      </div>

      {/* Archive Toggle and Categories */}
      <div className="mb-8 animate-fade-in-up stagger-3 space-y-4">
        {/* Archive Toggle */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setFilters({ archived: false })}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ease-in-out transform hover:scale-105 active:scale-95 ${
              !filters.archived
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 shadow-md'
                : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            Active Notes ({notes.length})
          </button>
          <button
            onClick={() => setFilters({ archived: true })}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ease-in-out transform hover:scale-105 active:scale-95 ${
              filters.archived
                ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 shadow-md'
                : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            Archived ({archivedNotes.length})
          </button>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2">
          {['all', 'work', 'personal', 'ideas', 'memories', 'thoughts', 'other'].map((category) => {
            const isSelected = filters.category === category;
            
            return (
              <button 
                key={category} 
                onClick={() => handleCategoryFilter(category)} 
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ease-in-out transform hover:scale-105 active:scale-95 ${
                  isSelected 
                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 shadow-md' 
                    : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {category === 'all' ? 'All' : category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Semantic Results */}
      {showSemantic && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Brain className="h-5 w-5 text-purple-500" /> Semantic Results
            </h3>
            <button onClick={clearSemantic} className="text-sm text-purple-600 dark:text-purple-400 hover:underline">Clear</button>
          </div>
          {ai.semanticResults.length === 0 ? (
            <p className="text-sm text-gray-600 dark:text-gray-400">No results.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ai.semanticResults.map((note, index) => (
                <NoteCard
                  key={note._id}
                  note={note}
                  index={index}
                  onEdit={handleEditNote}
                  onDelete={handleDeleteNote}
                  onArchive={handleArchiveNote}
                  onUnarchive={handleUnarchiveNote}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Notes Grid */}
      <div className="animate-fade-in-up stagger-4">
        {loading ? (
          // Show loading cards while fetching notes
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <div 
                key={index}
                className="animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <LoadingCard />
              </div>
            ))}
          </div>
        ) : sortedNotes.length === 0 ? (
          <div className="text-center py-12 animate-fade-in-up">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center transition-all duration-300 ease-in-out transform hover:scale-110">
              <Plus className="h-12 w-12 text-gray-400 dark:text-gray-500 transition-all duration-300 ease-in-out" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
              {filters.archived ? 'No archived notes found' : 'No notes found'}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {filters.search || filters.category !== 'all' 
                ? 'Try adjusting your search or filter criteria'
                : filters.archived
                  ? 'You haven\'t archived any notes yet'
                  : 'Create your first note to get started'
              }
            </p>
            {!filters.search && filters.category === 'all' && (
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg flex items-center space-x-2 mx-auto transition-all duration-300 ease-in-out transform hover:scale-105 active:scale-95"
              >
                <Plus className="h-5 w-5 transition-all duration-300 ease-in-out transform group-hover:rotate-90" />
                <span>Create Your First Note</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedNotes.map((note, index) => (
              <div 
                key={note._id}
                className="animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <NoteCard 
                  note={note} 
                  onEdit={handleEditNote}
                  onDelete={handleDeleteNote}
                  onArchive={handleArchiveNote}
                  onUnarchive={handleUnarchiveNote}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Note Modal */}
      <CreateNoteModal
        open={isCreateModalOpen}
        onClose={handleCloseModal}
        editingNote={editingNote}
      />
    </div>
  );
};

export default Dashboard;
