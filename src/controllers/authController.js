const authService = require('../services/authService');
const tenantService = require('../services/tenantService');
const userService = require('../services/userService');

exports.register = async (req, res, next) => {
    try {
        const { name, email, password, role, tenantName } = req.body;

        let tenantId;
        if (tenantName) {
            const tenant = await tenantService.createTenant({ name: tenantName });
            tenantId = tenant._id;
        } else {
            tenantId = req.body.tenantId;
            if (!tenantId) {
                return res.status(400).json({
                    success: false,
                    message: 'Tenant ID or tenant name is required',
                });
            }
        }

        const result = await authService.register(
            { name, email, password, role },
            tenantId
        );

        res.status(201).json({
            success: true,
            data: result,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const result = await authService.login(email, password);

        res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        res.status(401).json({
            success: false,
            message: error.message,
        });
    }
};
