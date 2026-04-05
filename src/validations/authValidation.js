const { check } = require('express-validator');

const registerValidation = [
  check('name', 'Name is required').not().isEmpty(),
  check('email', 'Please include a valid email').isEmail(),
  check('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
  // Validate role if passed, fallback happens in model default
  check('role', 'Invalid role').optional().isIn(['Viewer', 'Analyst', 'Admin'])
];

const loginValidation = [
  check('email', 'Please include a valid email').isEmail(),
  check('password', 'Password is required').exists()
];

module.exports = {
  registerValidation,
  loginValidation
};
