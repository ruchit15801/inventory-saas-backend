const User = require('../models/User');

exports.createUser = async (userData, tenantId) => {
  const user = await User.create({
    ...userData,
    tenantId,
  });
  return user;
};

exports.getUsers = async (tenantId, filters = {}) => {
  const query = { tenantId, ...filters };
  const users = await User.find(query).select('-password').sort({ createdAt: -1 });
  return users;
};

exports.getUserById = async (userId, tenantId) => {
  const user = await User.findOne({ _id: userId, tenantId }).select('-password');
  if (!user) {
    throw new Error('User not found');
  }
  return user;
};

exports.updateUser = async (userId, updateData, tenantId) => {
  const user = await User.findOneAndUpdate(
    { _id: userId, tenantId },
    updateData,
    { new: true, runValidators: true }
  ).select('-password');
  if (!user) {
    throw new Error('User not found');
  }
  return user;
};
