/**
 * Input Validation Module for Venturalink
 * Provides utilities for form validation, email verification, and input sanitization
 * @module input-validation
 */

/**
 * Validates email format using RFC 5322 simplified regex
 * @param {string} email - Email address to validate
 * @returns {boolean} True if email format is valid
 */
export function validateEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Validates password strength
 * @param {string} password - Password to validate
 * @returns {object} Validation result with strength and requirements
 */
export function validatePassword(password) {
  if (!password || typeof password !== 'string') {
    return { valid: false, strength: 'invalid', message: 'Password is required' };
  }

  const requirements = {
    hasUpperCase: /[A-Z]/.test(password),
    hasLowerCase: /[a-z]/.test(password),
    hasNumbers: /\d/.test(password),
    hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
    isLongEnough: password.length >= 8
  };

  const requirementsMet = Object.values(requirements).filter(Boolean).length;
  const strengthLevels = ['weak', 'fair', 'good', 'strong', 'very-strong'];
  const strength = strengthLevels[Math.min(requirementsMet - 1, 4)];

  return {
    valid: requirementsMet >= 3,
    strength,
    requirements,
    score: requirementsMet,
    message: `Password strength: ${strength}`
  };
}

/**
 * Sanitizes user input by removing potentially harmful characters
 * @param {string} input - Input to sanitize
 * @returns {string} Sanitized input
 */
export function sanitizeInput(input) {
  if (!input || typeof input !== 'string') return '';
  return input
    .trim()
    .replace(/[<>"']/g, '') // Remove HTML-like characters
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, ''); // Remove event handlers
}

/**
 * Validates proposal form data
 * @param {object} formData - Form data to validate
 * @returns {object} Validation result
 */
export function validateProposalForm(formData) {
  const errors = {};
  const warnings = {};

  // Title validation
  if (!formData.title || formData.title.trim().length === 0) {
    errors.title = 'Title is required';
  } else if (formData.title.length < 5) {
    errors.title = 'Title must be at least 5 characters';
  } else if (formData.title.length > 100) {
    errors.title = 'Title must not exceed 100 characters';
  }

  // Description validation
  if (!formData.description || formData.description.trim().length === 0) {
    errors.description = 'Description is required';
  } else if (formData.description.length < 20) {
    errors.description = 'Description must be at least 20 characters';
  } else if (formData.description.length > 1000) {
    warnings.description = 'Description is quite long, consider being more concise';
  }

  // Amount validation
  const amount = parseFloat(formData.amount);
  if (!formData.amount || isNaN(amount)) {
    errors.amount = 'Valid amount is required';
  } else if (amount <= 0) {
    errors.amount = 'Amount must be greater than 0';
  } else if (amount > 100000000) {
    warnings.amount = 'Very large amount - please verify this is correct';
  }

  // Equity validation (if provided)
  if (formData.equity) {
    const equity = parseFloat(formData.equity);
    if (isNaN(equity)) {
      errors.equity = 'Equity must be a valid number';
    } else if (equity < 0 || equity > 100) {
      errors.equity = 'Equity must be between 0 and 100';
    }
  }

  // Category validation
  if (!formData.category || formData.category.trim().length === 0) {
    errors.category = 'Category is required';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    warnings,
    fieldCount: Object.keys(formData).length,
    errorCount: Object.keys(errors).length
  };
}

/**
 * Validates email format and provides feedback
 * @param {string} email - Email to validate
 * @returns {object} Validation result
 */
export function validateEmailDetailed(email) {
  const trimmedEmail = email?.trim() || '';
  const checks = {
    isEmpty: trimmedEmail.length === 0,
    hasAtSymbol: trimmedEmail.includes('@'),
    hasValidFormat: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail),
    isNotTooLong: trimmedEmail.length <= 254 // RFC 5321
  };

  return {
    valid: Object.values(checks).every(Boolean),
    checks,
    email: trimmedEmail
  };
}

/**
 * Validates user profile data
 * @param {object} profileData - User profile data
 * @returns {object} Validation result
 */
export function validateUserProfile(profileData) {
  const errors = {};

  // Name validation
  if (profileData.firstName && profileData.firstName.trim().length > 50) {
    errors.firstName = 'First name must not exceed 50 characters';
  }

  if (profileData.lastName && profileData.lastName.trim().length > 50) {
    errors.lastName = 'Last name must not exceed 50 characters';
  }

  // Phone validation
  if (profileData.phone) {
    const phoneRegex = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
    if (!phoneRegex.test(profileData.phone.replace(/\s/g, ''))) {
      errors.phone = 'Phone number format is invalid';
    }
  }

  // Bio validation
  if (profileData.bio && profileData.bio.length > 500) {
    errors.bio = 'Bio must not exceed 500 characters';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

/**
 * Utility function to check if object has any validation errors
 * @param {object} validationResult - Result from validation function
 * @returns {boolean} True if there are errors
 */
export function hasValidationErrors(validationResult) {
  return validationResult && validationResult.errors && Object.keys(validationResult.errors).length > 0;
}

/**
 * Gets user-friendly error message
 * @param {string} fieldName - Name of the field with error
 * @param {string} errorMessage - Error message
 * @returns {string} Formatted error message
 */
export function formatErrorMessage(fieldName, errorMessage) {
  return `${fieldName}: ${errorMessage}`;
}

export default {
  validateEmail,
  validatePassword,
  sanitizeInput,
  validateProposalForm,
  validateEmailDetailed,
  validateUserProfile,
  hasValidationErrors,
  formatErrorMessage
};
