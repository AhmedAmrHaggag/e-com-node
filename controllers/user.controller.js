const User = require('../models/user.model');
const catchAsync = require('../utlitis/catch-async.utlitis');

exports.createUser =(role)=>{
    return catchAsync( async (req,res) => {
        const {name,email,password,phone,address,gender} = req.body;
        const user = await User.create({name,email,password,phone,address,gender,role});
        res.status(201).json({message:'user created',data:user});
    })
}
exports.getUsers = catchAsync(async(req,res)=>{
    const users = await User.find();
    res.status(200).json({message:'users found',data:users});
});

const bcrypt = require('bcrypt');
exports.updateUser = catchAsync(async (req, res) => {
    const id = req.params.id;
    const { name, email, phone, address, gender, password } = req.body;

    const updateFields = { name, email, phone, address, gender };

    if (password && password.trim() !== "") {
        updateFields.password = await bcrypt.hash(password, 10);
    }

    const user = await User.findByIdAndUpdate(
        { _id: id },
        updateFields,
        { new: true, runValidators: true } 
    );

    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ message: 'user updated successfully', data: user });
});

exports.deleteUser =catchAsync(async (req,res) => {
    const id = req.params.id;
    const user = await User.findByIdAndDelete(id);
    res.status(200).json({message:'user deleted successfully',data:user});
});