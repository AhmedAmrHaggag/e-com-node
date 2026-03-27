const User = require('../models/user.model');
const jwt = require('jsonwebtoken');

const signinToken = (user) => {
    const { _id, name, role } = user;
    return jwt.sign(
        { _id, name, role },
        process.env.SECRERT_KEY,
        { expiresIn: process.env.JWT_EXPIRES_IN }
    );
};

exports.login = async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
        return res.status(500).json({ message: 'Wrong email & Password' })
    };
    const isCorrect = await user.isCorrectPassword(password);
    if (!isCorrect) {
        return res.status(500).json({ message: 'Wrong email & Password' });
    }

    const token = signinToken(user);


    return res.status(200).json({ message: `you are logged in `, token });

}