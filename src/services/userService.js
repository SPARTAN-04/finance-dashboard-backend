const User = require('../models/User');

const getAllUsers = async () => {
  return await User.find({}).select('-password');
};

const updateUserRole = async (userId, role) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');
  user.role = role;
  await user.save();
  return { _id: user._id, name: user.name, role: user.role };
};

const updateUserStatus = async (userId, status) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');
  user.status = status;
  await user.save();
  return { _id: user._id, name: user.name, status: user.status };
};

module.exports = {
  getAllUsers,
  updateUserRole,
  updateUserStatus,
};
