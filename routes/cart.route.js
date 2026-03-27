
const express = require('express');
const router = express.Router();
const {
    getCart,
    addToCart,
    cartList,
    updateCart,
    deleteProductFromCart,
    emptyCart
} = require('../controllers/cart.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.get('/userCart', authenticate, authorize('user'), getCart);
router.post('/', authenticate, authorize('user'), addToCart);
router.put('/item/:itemId', authenticate, authorize('user'), updateCart);         
router.delete('/item/:itemId', authenticate, authorize('user'), deleteProductFromCart); 
router.delete('/empty', authenticate, authorize('user'), emptyCart);             
router.get('/', authenticate, authorize('admin'), cartList);

module.exports = router;

