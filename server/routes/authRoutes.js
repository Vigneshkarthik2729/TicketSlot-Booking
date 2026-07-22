const express = require('express');
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');
const { signupRules, loginRules } = require('../validations');

const router = express.Router();

router.post('/signup', signupRules, validate, authController.signup);
router.post('/login', loginRules, validate, authController.login);

module.exports = router;
