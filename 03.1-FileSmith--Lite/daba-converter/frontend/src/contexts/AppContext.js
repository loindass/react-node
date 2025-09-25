import React, { createContext, useContext, useReducer } from 'react';

const AppContext = createContext();

const appReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_CONVERSION_HISTORY':
      return { ...state, conversionHistory: action.payload };
    case 'ADD_CONVERSION':
      return {
        ...state,
        conversionHistory: [action.payload, ...state.conversionHistory.slice(0, 49)]
      };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
};

const initialState = {
  isLoading: false,
  error: null,
  conversionHistory: [],
  userPreferences: {
    autoDownload: true,
    showNotifications: true,
    defaultFormat: 'pdf'
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const setLoading = (isLoading) => {
    dispatch({ type: 'SET_LOADING', payload: isLoading });
  };

  const setError = (error) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const addConversion = (conversion) => {
    dispatch({
      type: 'ADD_CONVERSION',
      payload: {
        ...conversion,
        id: Date.now(),
        timestamp: new Date().toISOString()
      }
    });
  };

  const value = {
    ...state,
    setLoading,
    setError,
    clearError,
    addConversion
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};