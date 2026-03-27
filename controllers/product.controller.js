const Product = require('../models/product.model');
const catchAsync = require('../utlitis/catch-async.utlitis');

exports.getProducts = async (req,res) => {
    const products = await Product.find();
    res.status(200).json({message:'products full List',data:products});
};

exports.getProductsBySlug = async (req,res) => {
    const {slug} = req.params;
    const product = await Product.findOne({slug});
    if(!product){
        return res.status(404).json({message:`can't find the product with slug ${slug}`})
    };
    res.status(200).json({message:`your product with slug ${slug}`,data:product});
};

exports.addProduct = async (req,res) => {
    const {name,desc,price,stock,slug} = req.body ;
    const imgUrl = req.file.filename;
    const product = await Product.create({name,desc,price,stock,slug,imgUrl});
    res.status(201).json({message:'product added successfully',data:product});
};

exports.updateProduct = catchAsync(async (req,res) => {
    const id = req.params.id;
    const {name,desc,price,stock,slug} = req.body ;
    const imgUrl = req.file.filename;
    const product = await Product.findByIdAndUpdate({_id:id},{name,desc,price,stock,slug,imgUrl},{new:true});
    res.status(200).json({message:'user updated successfully',data:product});
});

exports.deleteProduct =catchAsync(async (req,res) => {
    const id = req.params.id;
    const product = await Product.findByIdAndDelete(id);
    res.status(200).json({message:'product deleted successfully',data:product});
});


exports.getReletedProducts = async(req,res)=>{
 const {slug} =req.params;
    const product = await Product.find({slug:{$ne:slug}});
    
    res.status(200).json({message:`related product by slug ${slug} `,data:product});

}

exports.getPaginatedProducts = (req,res)=>{
    res.status(200).json(res.paginateResult);
}