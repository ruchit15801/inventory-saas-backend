const User = require('../models/User');
const Tenant = require('../models/Tenant');
const generateToken = require('../utils/generateToken');

exports.register = async (userData, tenantId) => {
    const { name, email, password, role } = userData;

    const existingUser = await User.findOne({ email, tenantId });
    if (existingUser) {
        throw new Error('User already exists');
    }

    const user = await User.create({
        name,
        email,
        password,
        role: role || 'Staff',
        tenantId,
    });

    const token = generateToken(user._id);

    return {
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            tenantId: user.tenantId,
        },
        token,
    };
};

exports.login = async (email, password) => {
    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.isActive) {
        throw new Error('Invalid credentials');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        throw new Error('Invalid credentials');
    }

    const token = generateToken(user._id);

    return {
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            tenantId: user.tenantId,
        },
        token,
    };
};
