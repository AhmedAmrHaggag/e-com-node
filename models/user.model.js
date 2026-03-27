const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
    name: {
        type : String,
        required : true,
    },
    email :{
        type : String ,
        required : true ,
        unique : true ,
        lowercase : true,
        trim: true 
    },
    password:{
        type:String,
    },
    phone:{
        type: String,
    },
    gender:{
        type:String,
        enum:['male','female'],

    },
    address:{
        type:String,
    },
    role:{
        type : String,
        enum:['admin','user'],
    }

},{
    timestamps:true,  
})

userSchema.pre('save',async function (next) {
    if(!this.isModified('password')) next;
    this.password = await bcrypt.hash(this.password,10);
    next;
});

userSchema.methods.isCorrectPassword = async function (inputPassword) {
    return await bcrypt.compare(inputPassword,this.password);
}

module.exports = mongoose.model('User',userSchema);