
const Cart = require('../models/cart.model');
const Product = require('../models/product.model');
const catchAsync = require('../utlitis/catch-async.utlitis');

exports.getCart = catchAsync(async (req, res) => {
    const user = req.user._id;

    const cart = await Cart.findOne({ user }).populate('items.product', 'name price stock');

    if (!cart || cart.items.length === 0) {
        return res.status(200).json({ message: 'Your cart is empty', data: null });
    }

    res.status(200).json({ message: 'User cart', data: cart });
});

exports.addToCart = catchAsync(async (req, res) => {
    const { product: productId, quantity = 1 } = req.body;
    const user = req.user._id;

    if (quantity < 1 || !Number.isInteger(Number(quantity))) {
        return res.status(400).json({ message: 'Quantity must be a positive integer' });
    }

    const myProduct = await Product.findById(productId);
    if (!myProduct) {
        return res.status(404).json({ message: 'Product not found' });
    }

    if (myProduct.stock < quantity) {
        return res.status(400).json({
            message: `Insufficient stock. Only ${myProduct.stock} item(s) available`
        });
    }

    let cart = await Cart.findOne({ user });

    if (!cart) {
        cart = new Cart({
            user,
            items: [{ product: productId, quantity, price: myProduct.price }]
        });
    } else {
        const existingItemIndex = cart.items.findIndex(
            item => item.product.toString() === productId.toString()
        );

        if (existingItemIndex > -1) {
            const newQuantity = cart.items[existingItemIndex].quantity + Number(quantity);

            if (myProduct.stock < newQuantity) {
                return res.status(400).json({
                    message: `Insufficient stock. Only ${myProduct.stock} item(s) available`
                });
            }
            cart.items[existingItemIndex].quantity = newQuantity;
            cart.items[existingItemIndex].price = myProduct.price;
        } else {
            cart.items.push({ product: productId, quantity, price: myProduct.price });
        }
    }

    await cart.save(); 

    res.status(200).json({ message: 'Product added to cart', data: cart });
});

exports.updateCart = catchAsync(async (req, res) => {
    const { itemId } = req.params;     
    const { quantity } = req.body;
    const user = req.user._id;

    if (!quantity || quantity < 1 || !Number.isInteger(Number(quantity))) {
        return res.status(400).json({ message: 'Quantity must be a positive integer' });
    }

    const cart = await Cart.findOne({ user });
    if (!cart) {
        return res.status(404).json({ message: 'Cart not found' });
    }

    const item = cart.items.id(itemId);
    if (!item) {
        return res.status(404).json({ message: 'Item not found in cart' });
    }

   
    const myProduct = await Product.findById(item.product);
    if (!myProduct) {
        return res.status(404).json({ message: 'Product no longer exists' });
    }
    if (myProduct.stock < quantity) {
        return res.status(400).json({
            message: `Insufficient stock. Only ${myProduct.stock} item(s) available`
        });
    }

    item.quantity = Number(quantity);
    await cart.save();

    res.status(200).json({ message: 'Cart item updated successfully', data: cart });
});

exports.deleteProductFromCart = catchAsync(async (req, res) => {
    const { itemId } = req.params;
    const user = req.user._id;

    const cart = await Cart.findOne({ user });
    if (!cart) {
        return res.status(404).json({ message: 'Cart not found' });
    }

    const item = cart.items.id(itemId);
    if (!item) {
        return res.status(404).json({ message: 'Item not found in cart' });
    }

    item.deleteOne(); 
    await cart.save();

    res.status(200).json({ message: 'Product removed from cart', data: cart });
});

exports.emptyCart = catchAsync(async (req, res) => {
    const user = req.user._id;

    const cart = await Cart.findOne({ user });
    if (!cart) {
        return res.status(404).json({ message: 'Cart not found' });
    }

    cart.items = [];
    await cart.save();

    res.status(200).json({ message: 'Cart emptied successfully' });
});

exports.cartList = catchAsync(async (req, res) => {
    const carts = await Cart.find()
        .populate('items.product', 'name price')
        .populate('user', 'name email -_id');

    res.status(200).json({ message: 'All carts', data: carts });
});
