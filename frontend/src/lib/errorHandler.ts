import { toast } from 'sonner';

export type ErrorSeverity = 'info' | 'warning' | 'error' | 'success';

export interface ErrorAction {
  label: string;
  action: () => void;
}

export interface ErrorDetails {
  message: string;
  severity?: ErrorSeverity;
  title?: string;
  actions?: ErrorAction[];
  duration?: number;
}

class ErrorHandler {
  private static getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }
    if (typeof error === 'string') {
      return error;
    }
    if (error && typeof error === 'object' && 'message' in error) {
      return String(error.message);
    }
    return 'An unexpected error occurred';
  }

  private static getErrorTitle(error: unknown, context?: string): string {
    if (typeof error === 'object' && error !== null) {
      if ('status' in error) {
        const status = Number(error.status);
        if (status === 400) return 'Validation Error';
        if (status === 401) return 'Authentication Required';
        if (status === 403) return 'Access Denied';
        if (status === 404) return 'Not Found';
        if (status >= 500) return 'Server Error';
      }
    }
    
    if (context) {
      return context;
    }
    
    return 'Error';
  }

  private static getDefaultActions(error: unknown): ErrorAction[] {
    const actions: ErrorAction[] = [];
    
    if (typeof error === 'object' && error !== null) {
      if ('status' in error) {
        const status = Number(error.status);
        
        if (status === 401) {
          actions.push({
            label: 'Login',
            action: () => {
              window.location.href = '/login';
            }
          });
        }
        
        if (status >= 500) {
          actions.push({
            label: 'Retry',
            action: () => {
              window.location.reload();
            }
          });
        }
      }
    }
    
    // Always add contact support for critical errors
    if (actions.length === 0) {
      actions.push({
        label: 'Contact Support',
        action: () => {
          window.location.href = 'mailto:support@sshospital.com';
        }
      });
    }
    
    return actions;
  }

  static show(error: unknown, context?: string, customActions?: ErrorAction[]): void {
    const message = this.getErrorMessage(error);
    const title = this.getErrorTitle(error, context);
    const actions = customActions || this.getDefaultActions(error);
    
    const errorDetails: ErrorDetails = {
      title,
      message,
      severity: 'error',
      actions,
      duration: 5000
    };

    // Show toast with actions
    toast.error(message, {
      description: title,
      action: actions.length > 0 ? {
        label: actions[0].label,
        onClick: actions[0].action
      } : undefined,
      duration: errorDetails.duration
    });

    // Log to console for debugging
    console.error(`[${title}] ${message}`, error);
  }

  static showSuccess(message: string, title?: string): void {
    toast.success(message, {
      description: title,
      duration: 3000
    });
  }

  static showWarning(message: string, title?: string): void {
    toast.warning(message, {
      description: title,
      duration: 4000
    });
  }

  static showInfo(message: string, title?: string): void {
    toast.info(message, {
      description: title,
      duration: 4000
    });
  }

  // Specific error handlers for common scenarios
  static handleNetworkError(error: unknown): void {
    this.show(error, 'Network Error', [
      {
        label: 'Retry',
        action: () => {
          window.location.reload();
        }
      },
      {
        label: 'Check Connection',
        action: () => {
          // Open network diagnostics or connectivity check
          if (!navigator.onLine) {
            this.showInfo('Please check your internet connection and try again.');
          } else {
            window.open('https://www.google.com', '_blank');
          }
        }
      }
    ]);
  }

  static handleValidationError(error: unknown, fieldName?: string): void {
    const message = this.getErrorMessage(error);
    const context = fieldName ? `Validation Error: ${fieldName}` : 'Validation Error';
    
    this.show(error, context, [
      {
        label: 'Fix Field',
        action: () => {
          // Focus on the problematic field if possible
          const field = document.querySelector(`[name="${fieldName}"]`) as HTMLElement;
          field?.focus();
          field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    ]);
  }

  static handleBookingError(error: unknown): void {
    const errorMessage = this.getErrorMessage(error);
    
    // Check for specific booking-related errors
    if (errorMessage.includes('already booked') || errorMessage.includes('overlap')) {
      this.show(error, 'Booking Conflict', [
        {
          label: 'Choose Different Time',
          action: () => {
            // Navigate back to time selection
            const timeSelection = document.querySelector('[data-testid="time-selection"]');
            timeSelection?.scrollIntoView({ behavior: 'smooth' });
          }
        },
        {
          label: 'View Schedule',
          action: () => {
            // Open schedule view
            window.location.href = '/dashboard/appointments';
          }
        }
      ]);
    } else if (errorMessage.includes('capacity') || errorMessage.includes('limit')) {
      this.show(error, 'Capacity Limit', [
        {
          label: 'Choose Different Clinic',
          action: () => {
            const clinicSelection = document.querySelector('[data-testid="clinic-selection"]');
            clinicSelection?.scrollIntoView({ behavior: 'smooth' });
          }
        },
        {
          label: 'Contact Clinic',
          action: () => {
            window.location.href = 'tel:+1234567890';
          }
        }
      ]);
    } else {
      this.show(error, 'Booking Error');
    }
  }

  static handleAuthError(error: unknown): void {
    this.show(error, 'Authentication Error', [
      {
        label: 'Login Again',
        action: () => {
          // Clear auth state and redirect to login
          localStorage.removeItem('authToken');
          window.location.href = '/login';
        }
      },
      {
        label: 'Reset Password',
        action: () => {
          window.location.href = '/forgot-password';
        }
      }
    ]);
  }
}

export default ErrorHandler;
