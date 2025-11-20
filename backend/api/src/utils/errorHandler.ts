/**
 * Enhanced Error Handling Utilities
 * Provides comprehensive error handling, logging, and user-friendly error messages
 */

import { logger } from './logger';

export enum ErrorCode {
  // General Errors (1xxx)
  UNKNOWN_ERROR = 1000,
  VALIDATION_ERROR = 1001,
  INVALID_INPUT = 1002,
  MISSING_PARAMETER = 1003,

  // Authentication & Authorization (2xxx)
  UNAUTHORIZED = 2000,
  FORBIDDEN = 2001,
  INVALID_SIGNATURE = 2002,
  EXPIRED_TOKEN = 2003,

  // Blockchain Errors (3xxx)
  BLOCKCHAIN_ERROR = 3000,
  TRANSACTION_FAILED = 3001,
  INSUFFICIENT_FUNDS = 3002,
  CONTRACT_ERROR = 3003,
  NETWORK_ERROR = 3004,
  INVALID_ADDRESS = 3005,

  // DKG Errors (4xxx)
  DKG_ERROR = 4000,
  DKG_NOT_INITIALIZED = 4001,
  DKG_PUBLISH_FAILED = 4002,
  DKG_QUERY_FAILED = 4003,
  DKG_NODE_UNAVAILABLE = 4004,
  INVALID_UAL = 4005,

  // Service Errors (5xxx)
  SERVICE_UNAVAILABLE = 5000,
  EXTERNAL_API_ERROR = 5001,
  DATABASE_ERROR = 5002,
  CACHE_ERROR = 5003,
  RATE_LIMIT_EXCEEDED = 5004,

  // Payment Errors (6xxx)
  PAYMENT_REQUIRED = 6000,
  INVALID_PAYMENT = 6001,
  PAYMENT_VERIFICATION_FAILED = 6002,
  INSUFFICIENT_PAYMENT = 6003,

  // Resource Errors (7xxx)
  RESOURCE_NOT_FOUND = 7000,
  RESOURCE_ALREADY_EXISTS = 7001,
  RESOURCE_LOCKED = 7002,
}

export class AppError extends Error {
  public code: ErrorCode;
  public statusCode: number;
  public isOperational: boolean;
  public context?: any;

  constructor(
    message: string,
    code: ErrorCode = ErrorCode.UNKNOWN_ERROR,
    statusCode: number = 500,
    isOperational: boolean = true,
    context?: any
  ) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.context = context;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, context?: any) {
    super(message, ErrorCode.VALIDATION_ERROR, 400, true, context);
  }
}

export class BlockchainError extends AppError {
  constructor(message: string, context?: any) {
    super(message, ErrorCode.BLOCKCHAIN_ERROR, 503, true, context);
  }
}

export class DKGError extends AppError {
  constructor(message: string, code: ErrorCode = ErrorCode.DKG_ERROR, context?: any) {
    super(message, code, 503, true, context);
  }
}

export class PaymentError extends AppError {
  constructor(message: string, context?: any) {
    super(message, ErrorCode.PAYMENT_REQUIRED, 402, true, context);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found', context?: any) {
    super(message, ErrorCode.RESOURCE_NOT_FOUND, 404, true, context);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized access', context?: any) {
    super(message, ErrorCode.UNAUTHORIZED, 401, true, context);
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Rate limit exceeded', context?: any) {
    super(message, ErrorCode.RATE_LIMIT_EXCEEDED, 429, true, context);
  }
}

/**
 * Error handler utility functions
 */
export class ErrorHandler {
  /**
   * Handle errors from blockchain operations
   */
  static handleBlockchainError(error: any, operation: string): never {
    logger.error(`Blockchain error during ${operation}:`, error);

    let message = `Blockchain operation failed: ${operation}`;
    let code = ErrorCode.BLOCKCHAIN_ERROR;

    // Parse specific blockchain errors
    if (error.message?.includes('insufficient funds')) {
      message = 'Insufficient funds to complete transaction';
      code = ErrorCode.INSUFFICIENT_FUNDS;
    } else if (error.message?.includes('nonce')) {
      message = 'Transaction nonce error - please retry';
      code = ErrorCode.TRANSACTION_FAILED;
    } else if (error.message?.includes('gas')) {
      message = 'Gas estimation failed - transaction may revert';
      code = ErrorCode.TRANSACTION_FAILED;
    } else if (error.message?.includes('network')) {
      message = 'Blockchain network error - please check connection';
      code = ErrorCode.NETWORK_ERROR;
    } else if (error.message?.includes('invalid address')) {
      message = 'Invalid Ethereum address provided';
      code = ErrorCode.INVALID_ADDRESS;
    } else if (error.reason) {
      message = `Contract error: ${error.reason}`;
      code = ErrorCode.CONTRACT_ERROR;
    }

    throw new BlockchainError(message, {
      operation,
      originalError: error.message,
      code: error.code,
    });
  }

  /**
   * Handle errors from DKG operations
   */
  static handleDKGError(error: any, operation: string): never {
    logger.error(`DKG error during ${operation}:`, error);

    let message = `DKG operation failed: ${operation}`;
    let code = ErrorCode.DKG_ERROR;

    // Parse specific DKG errors
    if (error.message?.includes('not initialized')) {
      message = 'DKG service not initialized - check if node is running';
      code = ErrorCode.DKG_NOT_INITIALIZED;
    } else if (error.message?.includes('publish')) {
      message = 'Failed to publish Knowledge Asset to DKG';
      code = ErrorCode.DKG_PUBLISH_FAILED;
    } else if (error.message?.includes('query') || error.message?.includes('get')) {
      message = 'Failed to query Knowledge Asset from DKG';
      code = ErrorCode.DKG_QUERY_FAILED;
    } else if (error.message?.includes('node') || error.message?.includes('connection')) {
      message = 'DKG node unavailable - please check if node is running';
      code = ErrorCode.DKG_NODE_UNAVAILABLE;
    } else if (error.message?.includes('UAL')) {
      message = 'Invalid or malformed UAL';
      code = ErrorCode.INVALID_UAL;
    }

    throw new DKGError(message, code, {
      operation,
      originalError: error.message,
    });
  }

  /**
   * Handle validation errors with detailed context
   */
  static handleValidationError(errors: any, context?: string): never {
    logger.warn(`Validation error ${context ? `in ${context}` : ''}:`, errors);

    const message = Array.isArray(errors)
      ? `Validation failed: ${errors.join(', ')}`
      : `Validation failed: ${errors}`;

    throw new ValidationError(message, { errors, context });
  }

  /**
   * Handle external API errors
   */
  static handleExternalAPIError(error: any, apiName: string): never {
    logger.error(`External API error (${apiName}):`, error);

    const message = `External service error: ${apiName} is currently unavailable`;

    throw new AppError(message, ErrorCode.EXTERNAL_API_ERROR, 503, true, {
      apiName,
      originalError: error.message,
      statusCode: error.response?.status,
    });
  }

  /**
   * Handle database errors
   */
  static handleDatabaseError(error: any, operation: string): never {
    logger.error(`Database error during ${operation}:`, error);

    const message = 'Database operation failed - please try again later';

    throw new AppError(message, ErrorCode.DATABASE_ERROR, 503, true, {
      operation,
      originalError: error.message,
    });
  }

  /**
   * Safely parse and log error details
   */
  static logError(error: Error | AppError, context?: string) {
    const errorInfo: any = {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };

    if (error instanceof AppError) {
      errorInfo.code = error.code;
      errorInfo.statusCode = error.statusCode;
      errorInfo.isOperational = error.isOperational;
      errorInfo.context = error.context;
    }

    if (context) {
      errorInfo.context = { ...errorInfo.context, userContext: context };
    }

    logger.error('Error occurred:', errorInfo);
  }

  /**
   * Convert unknown errors to AppError
   */
  static normalizeError(error: unknown, defaultMessage: string = 'An unexpected error occurred'): AppError {
    if (error instanceof AppError) {
      return error;
    }

    if (error instanceof Error) {
      return new AppError(error.message, ErrorCode.UNKNOWN_ERROR, 500, false, {
        originalError: error.message,
        stack: error.stack,
      });
    }

    if (typeof error === 'string') {
      return new AppError(error, ErrorCode.UNKNOWN_ERROR, 500, false);
    }

    return new AppError(defaultMessage, ErrorCode.UNKNOWN_ERROR, 500, false, {
      originalError: JSON.stringify(error),
    });
  }

  /**
   * Check if error is operational (expected) or programming error
   */
  static isOperationalError(error: Error): boolean {
    if (error instanceof AppError) {
      return error.isOperational;
    }
    return false;
  }

  /**
   * Create user-friendly error response
   */
  static formatErrorResponse(error: AppError | Error) {
    if (error instanceof AppError) {
      return {
        success: false,
        error: {
          code: error.code,
          message: error.message,
          ...(process.env.NODE_ENV === 'development' && {
            context: error.context,
            stack: error.stack,
          }),
        },
      };
    }

    // Generic error response
    return {
      success: false,
      error: {
        code: ErrorCode.UNKNOWN_ERROR,
        message: process.env.NODE_ENV === 'production'
          ? 'An unexpected error occurred'
          : error.message,
        ...(process.env.NODE_ENV === 'development' && {
          stack: error.stack,
        }),
      },
    };
  }
}

/**
 * Async error wrapper for route handlers
 */
export const asyncHandler = (fn: Function) => {
  return (req: any, res: any, next: any) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Retry decorator for functions that may fail temporarily
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number;
    delay?: number;
    backoff?: boolean;
    onRetry?: (attempt: number, error: any) => void;
  } = {}
): Promise<T> {
  const { maxRetries = 3, delay = 1000, backoff = true, onRetry } = options;

  let lastError: any;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt === maxRetries) {
        break;
      }

      if (onRetry) {
        onRetry(attempt, error);
      }

      const waitTime = backoff ? delay * Math.pow(2, attempt - 1) : delay;
      logger.warn(`Retry attempt ${attempt}/${maxRetries} after ${waitTime}ms`, {
        error: error instanceof Error ? error.message : String(error),
      });

      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }

  throw lastError;
}

/**
 * Timeout wrapper for async operations
 */
export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  errorMessage: string = 'Operation timed out'
): Promise<T> {
  let timeoutId: NodeJS.Timeout;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new AppError(errorMessage, ErrorCode.SERVICE_UNAVAILABLE, 504));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timeoutId!);
  }
}
