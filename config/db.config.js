const mongoose =require('mongoose');
const dbConnect =async()=>{
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`database connected:${conn.connection.host} `);
    } catch (error) {
        console.log(`database connection failed : ${error.message}`);
        process.exit(1);
    }
};

module.exports =dbConnect;