const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: String ,
    desc :  String ,
    price :  Number ,
    stock : Number ,
   imgUrl :  String ,
   slug :  {
    type : String,
    unique : true
   },
   category:String,
   isDeleted:{
    type:Boolean,
    default:false
   },
    isAvailable: {           
        type: Boolean,
        default: true
    }
},{
    timestamps :  true
});

productSchema.pre('save', function (next) {
    this.isAvailable = this.stock > 0;
    next;
});
 
productSchema.post('findOneAndUpdate', async function (doc) {
    if (doc) {
        doc.isAvailable = doc.stock > 0;
        await doc.save();
    }
});

module.exports = mongoose.model('Product',productSchema);