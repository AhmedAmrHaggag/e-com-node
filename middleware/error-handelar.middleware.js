
module.exports = (err,req,res,next)=>{
    err.statusCode = err.statusCode || 500;
    err.statusCode = err.statusCode || 'error';

    if(process.env.ENV === 'development'){
        return res.status(err.statusCode).json({
            status:err.statusCode,
            error:err,
            message:err.message,
            stack:err.stack
        });
    }
    res.status(err.statusCode).json({
      status:err.status,
        message:err.message,  
    })
};
