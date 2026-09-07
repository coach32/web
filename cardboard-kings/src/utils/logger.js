import { publicDataFetch } from '../api';

/**
 * Authoritative Logging Utility
 * Sends critical application events and errors to the central log repository.
 */
const logger = {
  async log(level, message, context = {}) {
    const userId = localStorage.getItem('user_id');
    
    // In production, we also log to console for local debugging
    if (process.env.NODE_ENV === 'development') {
      const color = level === 'error' ? 'red' : level === 'warn' ? 'orange' : 'blue';
      console.log(`%c[${level.toUpperCase()}] ${message}`, `color: ${color}; font-weight: bold;`, context);
    }

    try {
      // We use publicDataFetch because logging should work even if the session is broken
      // (which is often when we NEED to log an error)
      await publicDataFetch('create/system_logs_1739884512', {
        method: 'POST',
        body: JSON.stringify({
          level,
          message,
          context: typeof context === 'object' ? JSON.stringify(context) : String(context),
          user_id: userId || 'anonymous'
        })
      });
    } catch (err) {
      // Fallback if the logging itself fails
      console.error('Failed to transmit log artifact:', err);
    }
  },

  info(message, context) {
    return this.log('info', message, context);
  },

  warn(message, context) {
    return this.log('warn', message, context);
  },

  error(message, context) {
    return this.log('error', message, context);
  },

  fatal(message, context) {
    return this.log('fatal', message, context);
  }
};

export default logger;