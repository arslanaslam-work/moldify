import ApiError from '../utils/ApiError.js';

/**
 * Runs a validator function on req.body.
 * A validator returns an array of error messages (empty array = valid).
 * Usage: router.post('/register', validate(registerValidator), register)
 */
const validate = (validator) => (req, _res, next) => {
  const errors = validator(req.body || {});
  if (errors.length) throw new ApiError(400, 'Validation failed', errors);
  next();
};

export default validate;
