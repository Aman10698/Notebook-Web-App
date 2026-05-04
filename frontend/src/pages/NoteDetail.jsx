import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useNotes } from '../context/NotesContext';
import { useTheme } from '../context/ThemeContext';
import { useForm } from 'react-hook-form';
import { 
  ArrowLeft, 
  Edit, 
  Save, 
  X, 
  Trash2, 
  Star, 
  Tag, 
  Calendar,
  MoreVertical,
  Archive,
  ArchiveRestore,
  Plus,
  CheckSquare,
  Square,
  Sparkles,
  Lightbulb
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import LoadingCard from '../components/LoadingCard';
import { getCategoryIcon, getCategoryTextColor, getCategoryBackgroundColor, getTextColor, getSecondaryTextColor, getMutedTextColor } from '../utils/colors';

const NoteDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentNote, getNoteById, updateNote, deleteNote, archiveNote, unarchiveNote, addChecklistItem, updateChecklistItem, deleteChecklistItem, loading, summarizeText, getSuggestions } = useNotes();
  const { isDarkMode } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [newItemText, setNewItemText] = useState('');
  const [summary, setSummary] = useState([]);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (id) {
      getNoteById(id);
    }
  }, [id]);

  useEffect(() => {
    if (currentNote) {
      reset({
        title: currentNote.title,
        content: currentNote.content,
        category: currentNote.category,
        tags: currentNote.tags?.join(', ') || '',
        isImportant: currentNote.isImportant,
        color: currentNote.color || '#ffffff',
      });
    }
  }, [currentNote, reset]);

  const onSubmit = async (data) => {
    const tags = data.tags ? data.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [];
    
    const noteData = {
      title: data.title,
      content: data.content,
      category: data.category,
      tags,
      isImportant: data.isImportant || false,
      color: data.color || '#ffffff',
    };

    const result = await updateNote(id, noteData);
    
    if (result.success) {
      toast.success('Note updated successfully!');
      setIsEditing(false);
    } else {
      toast.error(result.message);
    }
  };

  // AI: Summarize content
  const handleSummarize = async () => {
    if (!currentNote?.content) return;
    setIsSummarizing(true);
    const res = await summarizeText(currentNote.content, 5);
    if (res.success) {
      setSummary(res.bullets);
    } else {
      toast.error(res.message);
    }
    setIsSummarizing(false);
  };

  // AI: Load related notes
  const handleLoadSuggestions = async () => {
    if (!currentNote?._id) return;
    setLoadingSuggestions(true);
    const res = await getSuggestions(currentNote._id, 5);
    if (res.success) setSuggestions(res.suggestions);
    else toast.error(res.message);
    setLoadingSuggestions(false);
  };

  const handleDelete = async () => {
    const result = await deleteNote(id);
    
    if (result.success) {
      toast.success('Note deleted successfully!');
      navigate('/');
    } else {
      toast.error(result.message);
    }
  };

  const handleArchive = async () => {
    const result = await archiveNote(id);
    
    if (result.success) {
      toast.success('Note archived successfully!');
      navigate('/');
    } else {
      toast.error(result.message);
    }
  };

  const handleUnarchive = async () => {
    const result = await unarchiveNote(id);
    
    if (result.success) {
      toast.success('Note unarchived successfully!');
      navigate('/');
    } else {
      toast.error(result.message);
    }
  };

  // Checklist handlers
  const handleAddChecklistItem = async (e) => {
    e.preventDefault();
    const text = newItemText.trim();
    if (!text) return;
    const res = await addChecklistItem(id, text);
    if (res.success) {
      setNewItemText('');
    } else {
      toast.error(res.message);
    }
  };

  const handleToggleChecklistItem = async (itemId, completed) => {
    const res = await updateChecklistItem(id, itemId, { completed });
    if (!res.success) {
      toast.error(res.message);
    }
  };

  const handleUpdateChecklistText = async (itemId, text) => {
    const trimmed = text.trim();
    if (!trimmed) return; // ignore empty
    const res = await updateChecklistItem(id, itemId, { text: trimmed });
    if (!res.success) {
      toast.error(res.message);
    }
  };

  const handleDeleteChecklistItem = async (itemId) => {
    const res = await deleteChecklistItem(id, itemId);
    if (!res.success) {
      toast.error(res.message);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <Link
            to="/dashboard"
            className="inline-flex items-center space-x-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
        <LoadingCard />
      </div>
    );
  }

  if (!currentNote) {
    return (
      <div className="text-center py-20">
        <h2 className={`text-2xl font-bold mb-4 ${getTextColor(isDarkMode)}`}>Note not found</h2>
        <Link to="/" className="btn btn-primary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Link
            to="/"
            className="btn btn-outline flex items-center space-x-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </Link>
          
          <div className="flex items-center space-x-2">
            <span className="text-lg">{getCategoryIcon(currentNote.category)}</span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryTextColor(currentNote.category)}`}>
              {currentNote.category}
            </span>
            {currentNote.archived && (
              <span className="inline-flex items-center space-x-1 px-3 py-1 bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 text-sm rounded-full">
                <Archive className="w-4 h-4" />
                <span>Archived</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {!isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="btn btn-outline flex items-center space-x-2"
              >
                <Edit className="h-4 w-4" />
                <span>Edit</span>
              </button>
              
              {currentNote.archived ? (
                <button
                  onClick={handleUnarchive}
                  className="btn btn-outline text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20 flex items-center space-x-2"
                >
                  <ArchiveRestore className="h-4 w-4" />
                  <span>Unarchive</span>
                </button>
              ) : (
                <button
                  onClick={handleArchive}
                  className="btn btn-outline text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/20 flex items-center space-x-2"
                >
                  <Archive className="h-4 w-4" />
                  <span>Archive</span>
                </button>
              )}
              
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="btn btn-outline text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center space-x-2"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="btn btn-outline flex items-center space-x-2"
              >
                <X className="h-4 w-4" />
                <span>Cancel</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Note Content */}
      <div 
        className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm"
      >
        <div className="p-6">
          {isEditing ? (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Title */}
              <div>
                <label htmlFor="title" className={`block text-sm font-medium mb-2 ${getSecondaryTextColor(isDarkMode)}`}>
                  Title
                </label>
                <input
                  {...register('title', { required: 'Title is required' })}
                  type="text"
                  id="title"
                  className="input text-xl font-semibold"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.title.message}</p>
                )}
              </div>

              {/* Content */}
              <div>
                <label htmlFor="content" className={`block text-sm font-medium mb-2 ${getSecondaryTextColor(isDarkMode)}`}>
                  Content
                </label>
                <textarea
                  {...register('content', { required: 'Content is required' })}
                  id="content"
                  rows={12}
                  className="input resize-none"
                />
                {errors.content && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.content.message}</p>
                )}
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="category" className={`block text-sm font-medium mb-2 ${getSecondaryTextColor(isDarkMode)}`}>
                    Category
                  </label>
                  <select
                    {...register('category')}
                    id="category"
                    className="input"
                  >
                    <option value="personal">Personal</option>
                    <option value="work">Work</option>
                    <option value="ideas">Ideas</option>
                    <option value="memories">Memories</option>
                    <option value="thoughts">Thoughts</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="tags" className={`block text-sm font-medium mb-2 ${getSecondaryTextColor(isDarkMode)}`}>
                    Tags
                  </label>
                  <input
                    {...register('tags')}
                    type="text"
                    id="tags"
                    className="input"
                    placeholder="tag1, tag2, tag3"
                  />
                </div>
              </div>

              {/* Important */}
              <div className="flex items-center space-x-2">
                <input
                  {...register('isImportant')}
                  type="checkbox"
                  id="isImportant"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded"
                />
                <label htmlFor="isImportant" className={`text-sm font-medium flex items-center space-x-2 ${getSecondaryTextColor(isDarkMode)}`}>
                  <Star className="h-4 w-4 text-yellow-500" />
                  <span>Mark as Important</span>
                </label>
              </div>

              <button
                type="submit"
                className="btn btn-primary flex items-center space-x-2"
              >
                <Save className="h-4 w-4" />
                <span>Save Changes</span>
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Title */}
              <div className="flex items-start justify-between">
                <h1 className={`text-3xl font-bold ${getTextColor(isDarkMode)}`}>{currentNote.title}</h1>
                {currentNote.isImportant && (
                  <Star className="h-8 w-8 text-yellow-500 fill-current" />
                )}
              </div>

              {/* Content */}
              <div className="prose max-w-none">
                <p className={`text-lg leading-relaxed whitespace-pre-wrap ${getSecondaryTextColor(isDarkMode)}`}>
                  {currentNote.content}
                </p>
              </div>

              {/* AI: Smart Summary */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className={`text-xl font-semibold ${getTextColor(isDarkMode)} flex items-center gap-2`}>
                    <Sparkles className="h-5 w-5 text-purple-500" /> Smart Summary
                  </h3>
                  <button
                    onClick={handleSummarize}
                    disabled={isSummarizing}
                    className="btn btn-outline"
                  >
                    {isSummarizing ? 'Summarizing…' : 'Summarize'}
                  </button>
                </div>
                {summary.length > 0 ? (
                  <ul className={`list-disc ml-6 space-y-1 ${getSecondaryTextColor(isDarkMode)}`}>
                    {summary.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                ) : (
                  <p className={`text-sm ${getMutedTextColor(isDarkMode)}`}>Click Summarize to generate bullet points.</p>
                )}
              </div>

              {/* Tags */}
              {currentNote.tags && currentNote.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {currentNote.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600"
                    >
                      <Tag className="h-3 w-3 mr-1" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Checklist */}
              <div className="mt-4">
                <h3 className={`text-xl font-semibold mb-3 ${getTextColor(isDarkMode)}`}>Checklist</h3>
                {/* Progress */}
                {Array.isArray(currentNote.checklist) && currentNote.checklist.length > 0 && (
                  (() => {
                    const total = currentNote.checklist.length;
                    const completed = currentNote.checklist.filter(i => i.completed).length;
                    const percent = Math.round((completed / total) * 100);
                    return (
                      <div className="mb-3">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className={getSecondaryTextColor(isDarkMode)}>
                            {completed}/{total} completed
                          </span>
                          <span className={getSecondaryTextColor(isDarkMode)}>{percent}%</span>
                        </div>
                        <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded">
                          <div
                            className="h-2 bg-blue-600 dark:bg-blue-500 rounded"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })()
                )}

                {/* Items */}
                <div className="space-y-2">
                  {(currentNote.checklist || []).map(item => (
                    <div key={item._id} className="flex items-center gap-3 p-2 rounded hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <button
                        onClick={() => handleToggleChecklistItem(item._id, !item.completed)}
                        className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                        title={item.completed ? 'Mark as incomplete' : 'Mark as complete'}
                      >
                        {item.completed ? (
                          <CheckSquare className="h-5 w-5 text-green-600 dark:text-green-400" />
                        ) : (
                          <Square className="h-5 w-5 text-gray-500" />
                        )}
                      </button>
                      <input
                        defaultValue={item.text}
                        onBlur={(e) => {
                          if (e.target.value !== item.text) {
                            handleUpdateChecklistText(item._id, e.target.value);
                          }
                        }}
                        className={`flex-1 bg-transparent border-b border-transparent focus:border-blue-400 outline-none ${getTextColor(isDarkMode)} ${item.completed ? 'line-through opacity-70' : ''}`}
                      />
                      <button
                        onClick={() => handleDeleteChecklistItem(item._id)}
                        className="p-1 rounded text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                        title="Delete item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add new */}
                <form onSubmit={handleAddChecklistItem} className="mt-3 flex items-center gap-2">
                  <input
                    type="text"
                    value={newItemText}
                    onChange={(e) => setNewItemText(e.target.value)}
                    placeholder="Add a checklist item"
                    className="flex-1 input"
                  />
                  <button type="submit" className="btn btn-primary inline-flex items-center gap-1">
                    <Plus className="h-4 w-4" />
                    Add
                  </button>
                </form>
              </div>

              {/* Metadata */}
              <div className={`flex items-center justify-between text-sm pt-4 border-t border-gray-200 dark:border-gray-700 ${getMutedTextColor(isDarkMode)}`}>
                <div className="flex items-center space-x-4">
                  <span className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>Created {formatDistanceToNow(new Date(currentNote.createdAt), { addSuffix: true })}</span>
                  </span>
                  
                  {currentNote.updatedAt !== currentNote.createdAt && (
                    <span className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>Updated {formatDistanceToNow(new Date(currentNote.updatedAt), { addSuffix: true })}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Notes */}
      <div className="mt-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
        <div className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className={`text-xl font-semibold flex items-center gap-2 ${getTextColor(isDarkMode)}`}>
              <Lightbulb className="h-5 w-5 text-amber-500" /> Related Notes
            </h3>
            <button className="btn btn-outline" onClick={handleLoadSuggestions} disabled={loadingSuggestions}>
              {loadingSuggestions ? 'Loading…' : 'Suggest'}
            </button>
          </div>
          {suggestions.length === 0 ? (
            <p className={getMutedTextColor(isDarkMode)}>No suggestions yet. Click Suggest to find similar notes.</p>
          ) : (
            <ul className="space-y-2">
              {suggestions.map((n) => (
                <li key={n._id} className="flex items-center justify-between">
                  <Link to={`/notes/${n._id}`} className="text-blue-600 dark:text-blue-400 hover:underline">
                    {n.title}
                  </Link>
                  <span className="text-xs text-gray-500 dark:text-gray-400">score: {n._score?.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
              onClick={() => setShowDeleteConfirm(false)}
            />
            
            <div className="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/20 sm:mx-0 sm:h-10 sm:w-10">
                    <Trash2 className="h-6 w-6 text-red-600 dark:text-red-400" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className={`text-lg font-medium ${getTextColor(isDarkMode)}`}>Delete Note</h3>
                    <div className="mt-2">
                      <p className={`text-sm ${getSecondaryTextColor(isDarkMode)}`}>
                        Are you sure you want to delete "{currentNote.title}"? This action cannot be undone.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={handleDelete}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NoteDetail;
