const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Validation errors:', errors.array());
    
    // Create a more user-friendly error message
    const fieldErrors = errors.array().map(error => ({
      field: error.path,
      message: error.msg,
      value: error.value
    }));
    
    const errorMessage = fieldErrors.length === 1 
      ? `Validation failed: ${fieldErrors[0].field} - ${fieldErrors[0].message}`
      : `Validation failed for ${fieldErrors.length} fields: ${fieldErrors.map(e => `${e.field} (${e.message})`).join(', ')}`;
    
    return res.status(400).json({
      message: errorMessage,
      errors: fieldErrors
    });
  }
  next();
};

module.exports = validate;
