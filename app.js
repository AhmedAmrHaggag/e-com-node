const express = require('express');
const app =express();
const dotenv = require('dotenv');
const dbConnect = require('./config/db.config');
const path = require('path');

dotenv.config();

dbConnect();

const corsMiddleware = require('./middleware/cors.middleware');
app.use(corsMiddleware)


app.use(express.json());
app.use('/uploads',express.static(path.join(__dirname,'uploads')));

app.use('/api/v1/user',require('./routes/user.route'));
app.use('/api/v1/auth',require('./routes/auth.route'));
app.use('/api/v1/product',require('./routes/product.route'));
app.use('/api/v1/cart',require('./routes/cart.route'));
app.use('/api/v1/order',require('./routes/order.route'));
app.use('/api/v1/purchases',require('./routes/purchase.route'));
app.use('/api/v1/report',require('./routes/report.route'));

app.use('/api/v1/dashboard/editabout', require('./routes/about.route'));
app.use('/api/v1/dashboard/editcontact', require('./routes/contact.route'));
app.use('/api/v1/dashboard/edittestimonial', require('./routes/testimonial.route'));
app.use('/api/v1/dashboard/ ',require('./routes/Faq.route'));      



const AppError = require('./utlitis/err.utlitis');
const globelErrorHandler= require('./middleware/error-handelar.middleware');
app.use((req,res,next)=>{
next(new AppError(`cant find ${req.originalUrl} on this server`,404))
})

app.use(globelErrorHandler);




const port = process.env.PORT;
app.listen(port,()=>{
    console.log(`server started at port ${port} `); 
})