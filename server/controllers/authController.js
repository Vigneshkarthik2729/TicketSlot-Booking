const authService = require('../services/authService');
const { ROLES } = require('../models/User');
const { sendSuccess } = require('../utils/response');

const signup = async (req, res, next) => {
  try {
    const data = await authService.signup(req.body);
    return sendSuccess(res, 201, 'Signup successful', data);
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const data = await authService.login(req.body, ROLES.USER);
    return sendSuccess(res, 200, 'Login successful', data);
  } catch (err) {
    next(err);
  }
};

const adminLogin = async (req, res, next) => {
  try {
    const data = await authService.login(req.body, ROLES.ADMIN);
    return sendSuccess(res, 200, 'Admin login successful', data);
  } catch (err) {
    next(err);
  }
};

module.exports = { signup, login, adminLogin };
