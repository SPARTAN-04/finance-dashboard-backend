const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');
const { registerValidation, loginValidation } = require('../validations/authValidation');
const { validateOptions } = require('../middlewares/errorMiddleware');
const { apiLimiter } = require('../middlewares/rateLimiter');

// Rate limiting on auth endpoints
router.use(apiLimiter);

router.post('/register', registerValidation, validateOptions, registerUser);
router.post('/login', loginValidation, validateOptions, loginUser);

module.exports = router;
