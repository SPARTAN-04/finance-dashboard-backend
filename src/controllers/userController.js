const userService = require('../services/userService');

const getUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();
    res.json(users);
  } catch (error) {
    next(error);
  }
};

const updateRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['Viewer', 'Analyst', 'Admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    const updatedUser = await userService.updateUserRole(req.params.id, role);
    res.json(updatedUser);
  } catch (error) {
    if (error.message === 'User not found') {
      res.status(404);
    }
    next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Active', 'Inactive'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const updatedUser = await userService.updateUserStatus(req.params.id, status);
    res.json(updatedUser);
  } catch (error) {
    if (error.message === 'User not found') {
      res.status(404);
    }
    next(error);
  }
};

module.exports = { getUsers, updateRole, updateStatus };
