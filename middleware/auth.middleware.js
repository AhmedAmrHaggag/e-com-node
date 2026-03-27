const User = require('../models/user.model');
const jwt = require('jsonwebtoken');

exports.authenticate = async(req,res,next)=>{
const authHeader =req.headers.authorization;
if(!authHeader?.startsWith('Bearer') ){
   return res.status(401).json({message:'no token provided'});
}
const token = authHeader.split(' ')[1];
try {
const decoded = jwt.verify(token,process.env.SECRERT_KEY);
const user = await User.findById(decoded._id);
if(!user){
       return res.status(404).json({message:'Invalid user data'});
}
req.user = user;
next();
}
catch(error){
   return res.status(403).json({message:'Invalid or expirred token ',error:error.message});


}
};
