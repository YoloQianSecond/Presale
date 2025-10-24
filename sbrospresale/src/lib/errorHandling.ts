/**
 * Centralized Error Handling Utilities
 * 
 * This module provides secure error handling that prevents information disclosure
 * while maintaining good user experience and proper logging.
 */

export interface AppError {
  message: string
  code?: string
  details?: any
}

export interface UserFriendlyError {
  message: string
  canRetry: boolean
}

/**
 * Maps technical errors to user-friendly messages
 */
const ERROR_MESSAGES: Record<string, UserFriendlyError> = {
  // Authentication errors
  'INVALID_CREDENTIALS': {
    message: 'Invalid email or password. Please try again.',
    canRetry: true
  },
  'SESSION_EXPIRED': {
    message: 'Your session has expired. Please log in again.',
    canRetry: true
  },
  'UNAUTHORIZED': {
    message: 'You do not have permission to perform this action.',
    canRetry: false
  },
  
  // Database errors
  'PGRST116': {
    message: 'The requested record was not found.',
    canRetry: false
  },
  'PGRST301': {
    message: 'Unable to process your request. Please try again.',
    canRetry: true
  },
  '23505': {
    message: 'This information is already in use. Please use different details.',
    canRetry: true
  },
  '23503': {
    message: 'Unable to complete the operation due to data dependencies.',
    canRetry: false
  },
  
  // Network errors
  'NETWORK_ERROR': {
    message: 'Network connection error. Please check your internet connection and try again.',
    canRetry: true
  },
  'TIMEOUT': {
    message: 'The request timed out. Please try again.',
    canRetry: true
  },
  
  // Validation errors
  'VALIDATION_ERROR': {
    message: 'Please check your input and try again.',
    canRetry: true
  },
  'INSUFFICIENT_FUNDS': {
    message: 'Insufficient balance to complete this transaction.',
    canRetry: false
  },
  
  // File upload errors
  'FILE_TOO_LARGE': {
    message: 'The file is too large. Please select a smaller file.',
    canRetry: true
  },
  'INVALID_FILE_TYPE': {
    message: 'Invalid file type. Please select a PDF file.',
    canRetry: true
  }
}

/**
 * Default error message for unknown errors
 */
const DEFAULT_ERROR: UserFriendlyError = {
  message: 'An unexpected error occurred. Please try again later.',
  canRetry: true
}

/**
 * Converts technical errors to user-friendly messages
 */
export const getUserFriendlyError = (error: any): UserFriendlyError => {
  // Handle string errors
  if (typeof error === 'string') {
    return ERROR_MESSAGES[error] || { ...DEFAULT_ERROR, message: error }
  }
  
  // Handle Error objects
  if (error instanceof Error) {
    // Check for specific error codes
    if (error.message.includes('insufficient funds') || error.message.includes('insufficient balance')) {
      return ERROR_MESSAGES['INSUFFICIENT_FUNDS']
    }
    
    if (error.message.includes('User rejected')) {
      return { message: 'Transaction was cancelled.', canRetry: true }
    }
    
    if (error.message.includes('network') || error.message.includes('fetch')) {
      return ERROR_MESSAGES['NETWORK_ERROR']
    }
    
    // For development, you might want to show the actual error message
    // In production, always use generic messages
    if (process.env.NODE_ENV === 'development') {
      return { message: error.message, canRetry: true }
    }
  }
  
  // Handle Supabase errors
  if (error?.code) {
    return ERROR_MESSAGES[error.code] || DEFAULT_ERROR
  }
  
  // Handle PostgreSQL errors
  if (error?.details || error?.hint) {
    // Log the technical details but don't expose them
    console.error('Database error:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint
    })
    
    return ERROR_MESSAGES[error.code] || DEFAULT_ERROR
  }
  
  return DEFAULT_ERROR
}

/**
 * Logs errors securely without exposing sensitive information
 */
export const logError = (error: any, context?: string) => {
  const timestamp = new Date().toISOString()
  const logEntry = {
    timestamp,
    context,
    error: {
      message: error?.message || 'Unknown error',
      code: error?.code,
      name: error?.name,
      stack: error?.stack
    }
  }
  
  // In production, send to a logging service (e.g., Sentry, LogRocket)
  if (process.env.NODE_ENV === 'production') {
    // Example: Sentry.captureException(error, { extra: { context } })
    console.error('Error logged:', logEntry)
  } else {
    console.error('Development error:', logEntry)
  }
}

/**
 * Handles errors consistently across the application
 */
export const handleError = (error: any, context?: string): UserFriendlyError => {
  logError(error, context)
  return getUserFriendlyError(error)
}

/**
 * Creates a standardized error response
 */
export const createErrorResponse = (error: any, context?: string) => {
  const userError = handleError(error, context)
  return {
    success: false,
    error: userError.message,
    canRetry: userError.canRetry
  }
}