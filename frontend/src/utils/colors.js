// Category-based color mapping for consistent use across components
export const categoryColors = {
  personal: '#fef3c7',    // Light yellow
  work: '#bfdbfe',        // Light blue
  ideas: '#fef3c7',       // Light yellow
  memories: '#ddd6fe',    // Light purple
  thoughts: '#bbf7d0',    // Light green
  other: '#fecaca',       // Light pink
};

// Get background color for a category (with dark mode variants)
export const getCategoryBackgroundColor = (category, isDarkMode = false) => {
  if (isDarkMode) {
    // Use consistent dark background for all notes in dark mode
    return '#1f2937'; // Dark gray background for all categories
  }
  
  // Use consistent light background for all notes in light mode
  return '#ffffff'; // White background for all categories
};

// Get text color for category badges
export const getCategoryTextColor = (category) => {
  const colors = {
    personal: 'bg-red-100 dark:bg-red-900/80 text-red-800 dark:text-red-100',
    work: 'bg-blue-100 dark:bg-blue-900/80 text-blue-800 dark:text-blue-100',
    ideas: 'bg-yellow-100 dark:bg-yellow-900/80 text-yellow-800 dark:text-yellow-100',
    memories: 'bg-purple-100 dark:bg-purple-900/80 text-purple-800 dark:text-purple-100',
    thoughts: 'bg-green-100 dark:bg-green-900/80 text-green-800 dark:text-green-100',
    other: 'bg-pink-100 dark:bg-pink-900/80 text-pink-800 dark:text-pink-100',
  };
  return colors[category] || 'bg-gray-100 dark:bg-gray-900/80 text-gray-800 dark:text-gray-100';
};

// Get icon color for categories
export const getCategoryIconColor = (category) => {
  const colors = {
    personal: 'text-red-600 dark:text-red-400',
    work: 'text-blue-600 dark:text-blue-400',
    ideas: 'text-yellow-600 dark:text-yellow-400',
    memories: 'text-purple-600 dark:text-purple-400',
    thoughts: 'text-green-600 dark:text-green-400',
    other: 'text-pink-600 dark:text-pink-400',
  };
  return colors[category] || 'text-gray-600 dark:text-gray-400';
};

// Get emoji icon for categories
export const getCategoryIcon = (category) => {
  const icons = {
    personal: '💖',
    work: '💼',
    ideas: '💡',
    memories: '📸',
    thoughts: '🧠',
    other: '📝',
  };
  return icons[category] || '📝';
};

// Get appropriate text color based on background and theme
export const getTextColor = (isDarkMode = false) => {
  if (isDarkMode) {
    return 'text-gray-100'; // Light gray text for dark backgrounds
  }
  return 'text-gray-900'; // Dark gray text for light backgrounds
};

// Get appropriate secondary text color based on theme
export const getSecondaryTextColor = (isDarkMode = false) => {
  if (isDarkMode) {
    return 'text-gray-300'; // Lighter gray for secondary text in dark mode
  }
  return 'text-gray-600'; // Medium gray for secondary text in light mode
};

// Get appropriate muted text color based on theme
export const getMutedTextColor = (isDarkMode = false) => {
  if (isDarkMode) {
    return 'text-gray-400'; // Muted gray for subtle text in dark mode
  }
  return 'text-gray-500'; // Muted gray for subtle text in light mode
};
