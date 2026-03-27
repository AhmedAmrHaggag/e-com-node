const express = require("express");
const router = express.Router();
const {getProducts,getProductsBySlug,addProduct,updateProduct,deleteProduct, getReletedProducts, getPaginatedProducts} = require('../controllers/product.controller');
const{authenticate} = require('../middleware/auth.middleware');
const {authorize} = require('../middleware/role.middleware');
const {upload} = require('../middleware/upload.middleware');
const paginate = require('../middleware/paginate.middleware');
const Product = require('../models/product.model');


router.get('/',getProducts);
router.get('/paginate',paginate(Product),getPaginatedProducts);
router.get('/:slug',getProductsBySlug);
router.get('/related/:slug',getReletedProducts);

router.post('/',authenticate,authorize('admin'),upload.single('img'),addProduct);
router.put('/:id',authenticate,authorize('admin'),upload.single('img'),updateProduct);
router.delete('/:id',authenticate,authorize('admin'),deleteProduct);




module.exports = router;