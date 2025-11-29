/**
 * Utility functions for error handling
 */

/**
 * Extract a human-readable error message from various error types
 */
export function getErrorMessage(error: any): string {
  // If it's a string, return it directly
  if (typeof error === 'string') {
    return error
  }

  // Try to extract from Axios error response - check nested error.message first
  if (error?.response?.data?.error?.message) {
    return error.response.data.error.message
  }

  // Try error as a string
  if (error?.response?.data?.error && typeof error.response.data.error === 'string') {
    return error.response.data.error
  }

  if (error?.response?.data?.message) {
    return error.response.data.message
  }

  // Try standard Error object
  if (error?.message) {
    return error.message
  }

  // Try to stringify if it's an object
  if (typeof error === 'object' && error !== null) {
    try {
      return JSON.stringify(error)
    } catch {
      return 'An unknown error occurred'
    }
  }

  return 'An unknown error occurred'
}
