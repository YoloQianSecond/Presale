/**
 * Input Sanitization and Validation Utilities
 * 
 * This module provides secure input validation functions to prevent
 * malicious input and ensure data integrity.
 */

/**
 * Validates if a string is a valid Ethereum wallet address
 * @param address - The wallet address to validate
 * @returns boolean - True if valid, false otherwise
 */
export const validateWalletAddress = (address: string): boolean => {
  if (!address || typeof address !== 'string') {
    return false
  }
  
  // Check if it's a valid Ethereum address format (0x followed by 40 hex characters)
  const ethereumAddressRegex = /^0x[a-fA-F0-9]{40}$/
  return ethereumAddressRegex.test(address)
}

/**
 * Validates if a numeric value falls within a specified range
 * @param value - The numeric value to validate
 * @param min - Minimum allowed value
 * @param max - Maximum allowed value
 * @returns boolean - True if within range, false otherwise
 */
export const validateNumericRange = (value: number, min: number, max: number): boolean => {
  if (typeof value !== 'number' || isNaN(value)) {
    return false
  }
  
  if (typeof min !== 'number' || typeof max !== 'number') {
    return false
  }
  
  return value >= min && value <= max
}

/**
 * Sanitizes a string by removing potentially dangerous characters
 * @param input - The string to sanitize
 * @returns string - The sanitized string
 */
export const sanitizeString = (input: string): string => {
  if (typeof input !== 'string') {
    return ''
  }
  
  // Remove HTML tags and potentially dangerous characters
  return input
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/[<>'"&]/g, '') // Remove dangerous characters
    .trim()
}

/**
 * Validates and sanitizes an email address
 * @param email - The email address to validate
 * @returns boolean - True if valid, false otherwise
 */
export const validateEmail = (email: string): boolean => {
  if (!email || typeof email !== 'string') {
    return false
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email) && email.length <= 254
}

/**
 * Validates a transaction hash
 * @param txHash - The transaction hash to validate
 * @returns boolean - True if valid, false otherwise
 */
export const validateTxHash = (txHash: string): boolean => {
  if (!txHash || typeof txHash !== 'string') {
    return false
  }
  
  // Check if it's a valid transaction hash format (0x followed by 64 hex characters)
  const txHashRegex = /^0x[a-fA-F0-9]{64}$/
  return txHashRegex.test(txHash)
}