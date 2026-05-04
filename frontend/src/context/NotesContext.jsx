import { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const NotesContext = createContext();

const initialState = {
  notes: [],
  archivedNotes: [],
  reminders: [],
  currentNote: null,
  loading: false,
  error: null,
  ai: {
    semanticResults: [],
    suggesting: false,
    summarizing: false,
    searching: false,
  },
  filters: {
    category: 'all',
    search: '',
    sort: 'createdAt',
    order: 'desc',
    archived: false,
  },
};

const notesReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_NOTES':
      return { ...state, notes: action.payload };
    case 'SET_ARCHIVED_NOTES':
      return { ...state, archivedNotes: action.payload };
    case 'SET_REMINDERS':
      return { ...state, reminders: action.payload };
    case 'ADD_NOTE':
      return { ...state, notes: [action.payload, ...state.notes] };
    case 'UPDATE_NOTE':
      return {
        ...state,
        notes: state.notes.map(note =>
          note._id === action.payload._id ? action.payload : note
        ),
        archivedNotes: state.archivedNotes.map(note =>
          note._id === action.payload._id ? action.payload : note
        ),
        reminders: state.reminders.map(note =>
          note._id === action.payload._id ? action.payload : note
        ),
        currentNote: state.currentNote && state.currentNote._id === action.payload._id
          ? action.payload
          : state.currentNote,
      };
    case 'ARCHIVE_NOTE':
      return {
        ...state,
        notes: state.notes.filter(note => note._id !== action.payload._id),
        archivedNotes: [action.payload, ...state.archivedNotes],
        reminders: state.reminders.filter(note => note._id !== action.payload._id),
      };
    case 'UNARCHIVE_NOTE':
      return {
        ...state,
        archivedNotes: state.archivedNotes.filter(note => note._id !== action.payload._id),
        notes: [action.payload, ...state.notes],
      };
    case 'DELETE_NOTE':
      return {
        ...state,
        notes: state.notes.filter(note => note._id !== action.payload),
        archivedNotes: state.archivedNotes.filter(note => note._id !== action.payload),
        reminders: state.reminders.filter(note => note._id !== action.payload),
      };
    case 'SET_CURRENT_NOTE':
      return { ...state, currentNote: action.payload };
    case 'CLEAR_CURRENT_NOTE':
      return { ...state, currentNote: null };
    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case 'CLEAR_FILTERS':
      return { ...state, filters: initialState.filters };
    case 'AI_SET_SEMANTIC_RESULTS':
      return { ...state, ai: { ...state.ai, semanticResults: action.payload } };
    case 'AI_SET_FLAGS':
      return { ...state, ai: { ...state.ai, ...action.payload } };
    default:
      return state;
  }
};

export { NotesContext };
export const NotesProvider = ({ children }) => {
  const [state, dispatch] = useReducer(notesReducer, initialState);
  const { isAuthenticated } = useAuth();

  const fetchNotes = async (archived = false) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const params = new URLSearchParams();
      
      params.append('archived', archived.toString());
      
      if (state.filters.category !== 'all') {
        params.append('category', state.filters.category);
      }
      if (state.filters.search) {
        params.append('search', state.filters.search);
      }
      if (state.filters.sort) {
        params.append('sort', state.filters.sort);
      }
      if (state.filters.order) {
        params.append('order', state.filters.order);
      }

      const res = await axios.get(`/api/notes?${params.toString()}`);
      
      if (archived) {
        dispatch({ type: 'SET_ARCHIVED_NOTES', payload: res.data });
      } else {
        dispatch({ type: 'SET_NOTES', payload: res.data });
      }
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error.response?.data?.message || 'Failed to fetch notes',
      });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const fetchArchivedNotes = async () => {
    await fetchNotes(true);
  };

  const fetchReminders = async () => {
    try {
      const res = await axios.get('/api/notes/reminders');
      dispatch({ type: 'SET_REMINDERS', payload: res.data });
    } catch (error) {
      console.error('Failed to fetch reminders:', error);
    }
  };

  // Fetch notes when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchNotes(false);
      fetchArchivedNotes();
      fetchReminders();
    }
  }, [isAuthenticated]);

  // Refetch notes when filters change
  useEffect(() => {
    if (isAuthenticated) {
      if (state.filters.archived) {
        fetchArchivedNotes();
      } else {
        fetchNotes(false);
      }
    }
  }, [state.filters.category, state.filters.search, state.filters.sort, state.filters.order, state.filters.archived]);

  const createNote = async (noteData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      const res = await axios.post('/api/notes', noteData);
      
      // Add the note to state immediately for instant feedback
      dispatch({ type: 'ADD_NOTE', payload: res.data.note });
      
      // Also re-fetch notes to ensure consistency with filters
      await fetchNotes();
      
      // If the note has a reminder, refresh reminders list
      if (noteData.reminder?.enabled) {
        fetchReminders();
      }
      
      return { success: true, note: res.data.note };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to create note';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      return { success: false, message: errorMessage };
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const updateNote = async (id, noteData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const res = await axios.put(`/api/notes/${id}`, noteData);
      
      // Re-fetch notes to ensure the updated note appears with current filters
      await fetchNotes(false);
      await fetchArchivedNotes();
      
      // If reminder status changed, refresh reminders list
      if (noteData.reminder !== undefined) {
        fetchReminders();
      }
      
      return { success: true, note: res.data.note };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update note';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      return { success: false, message: errorMessage };
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const deleteNote = async (id) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      await axios.delete(`/api/notes/${id}`);
      
      // Re-fetch notes to ensure the list is updated with current filters
      await fetchNotes(false);
      await fetchArchivedNotes();
      
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to delete note';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      return { success: false, message: errorMessage };
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const archiveNote = async (id) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const res = await axios.put(`/api/notes/${id}/archive`);
      
      dispatch({ type: 'ARCHIVE_NOTE', payload: res.data.note });
      
      return { success: true, note: res.data.note };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to archive note';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      return { success: false, message: errorMessage };
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const unarchiveNote = async (id) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const res = await axios.put(`/api/notes/${id}/unarchive`);
      
      dispatch({ type: 'UNARCHIVE_NOTE', payload: res.data.note });
      
      return { success: true, note: res.data.note };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to unarchive note';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      return { success: false, message: errorMessage };
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Checklist APIs
  const addChecklistItem = async (noteId, text) => {
    try {
      const res = await axios.post(`/api/notes/${noteId}/checklist`, { text });
      dispatch({ type: 'UPDATE_NOTE', payload: res.data.note });
      return { success: true, note: res.data.note };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add checklist item';
      dispatch({ type: 'SET_ERROR', payload: message });
      return { success: false, message };
    }
  };

  const updateChecklistItem = async (noteId, itemId, data) => {
    try {
      const res = await axios.patch(`/api/notes/${noteId}/checklist/${itemId}`, data);
      dispatch({ type: 'UPDATE_NOTE', payload: res.data.note });
      return { success: true, note: res.data.note };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update checklist item';
      dispatch({ type: 'SET_ERROR', payload: message });
      return { success: false, message };
    }
  };

  const deleteChecklistItem = async (noteId, itemId) => {
    try {
      const res = await axios.delete(`/api/notes/${noteId}/checklist/${itemId}`);
      dispatch({ type: 'UPDATE_NOTE', payload: res.data.note });
      return { success: true, note: res.data.note };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete checklist item';
      dispatch({ type: 'SET_ERROR', payload: message });
      return { success: false, message };
    }
  };

  const getNoteById = async (id) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const res = await axios.get(`/api/notes/${id}`);
      dispatch({ type: 'SET_CURRENT_NOTE', payload: res.data });
      return { success: true, note: res.data };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch note';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      return { success: false, message: errorMessage };
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const completeReminder = async (id) => {
    try {
      const res = await axios.put(`/api/notes/${id}/reminder/complete`);
      dispatch({ type: 'UPDATE_NOTE', payload: res.data.note });
      fetchReminders(); // Refresh reminders list
      return { success: true, note: res.data.note };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to complete reminder';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      return { success: false, message: errorMessage };
    }
  };

  // ===== AI helpers =====
  const summarizeText = async (text, maxSentences = 5) => {
    try {
      dispatch({ type: 'AI_SET_FLAGS', payload: { summarizing: true } });
      const res = await axios.post('/api/ai/summarize', { text, maxSentences });
      return { success: true, bullets: res.data.bullets };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to summarize';
      return { success: false, message };
    } finally {
      dispatch({ type: 'AI_SET_FLAGS', payload: { summarizing: false } });
    }
  };

  const getSuggestions = async (noteId, limit = 5) => {
    try {
      dispatch({ type: 'AI_SET_FLAGS', payload: { suggesting: true } });
      const res = await axios.get(`/api/ai/suggestions/${noteId}?limit=${limit}`);
      return { success: true, suggestions: res.data.suggestions };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to get suggestions';
      return { success: false, message };
    } finally {
      dispatch({ type: 'AI_SET_FLAGS', payload: { suggesting: false } });
    }
  };

  const semanticSearch = async (q, opts = {}) => {
    try {
      dispatch({ type: 'AI_SET_FLAGS', payload: { searching: true } });
      const params = new URLSearchParams();
      params.set('q', q);
      if (opts.archived !== undefined) params.set('archived', String(opts.archived));
      if (opts.limit) params.set('limit', String(opts.limit));
      const res = await axios.get(`/api/ai/search?${params.toString()}`);
      dispatch({ type: 'AI_SET_SEMANTIC_RESULTS', payload: res.data.results });
      return { success: true, results: res.data.results };
    } catch (error) {
      const message = error.response?.data?.message || 'Semantic search failed';
      return { success: false, message };
    } finally {
      dispatch({ type: 'AI_SET_FLAGS', payload: { searching: false } });
    }
  };

  const setFilters = (filters) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  };

  const clearFilters = () => {
    dispatch({ type: 'CLEAR_FILTERS' });
  };

  const clearError = () => {
    dispatch({ type: 'SET_ERROR', payload: null });
  };

  const value = {
    ...state,
    createNote,
    updateNote,
    deleteNote,
    archiveNote,
    unarchiveNote,
    addChecklistItem,
    updateChecklistItem,
    deleteChecklistItem,
    getNoteById,
    completeReminder,
    fetchReminders,
    fetchArchivedNotes,
    setFilters,
    clearFilters,
    clearError,
    fetchNotes,
    // AI
    summarizeText,
    getSuggestions,
    semanticSearch,
  };

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
};

export const useNotes = () => {
  const context = useContext(NotesContext);
  if (!context) {
    throw new Error('useNotes must be used within a NotesProvider');
  }
  return context;
};
