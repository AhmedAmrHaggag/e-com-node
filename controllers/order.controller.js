
const Order = require('../models/order.model');
const Cart = require('../models/cart.model');
const Product = require('../models/product.model');
const catchAsync = require('../utlitis/catch-async.utlitis');

exports.getOrders = catchAsync(async (req, res) => {
    const user = req.user._id;

    const orders = await Order.find({ user })
        .populate('items.product', 'name price stock')
        .sort({ createdAt: -1 });

    res.status(200).json({ message: 'User orders', data: orders });
});

exports.makeOrder = catchAsync(async (req, res) => {
    const user = req.user._id;

    const cart = await Cart.findOne({ user }).populate('items.product');
    if (!cart || cart.items.length === 0) {
        return res.status(400).json({ message: 'Your cart is empty. Add products first.' });
    }

    const stockErrors = [];
    for (const item of cart.items) {
        const product = item.product;
        if (!product) {
            stockErrors.push(`A product in your cart no longer exists`);
            continue;
        }
        if (product.stock === 0) {
            stockErrors.push(`"${product.name}" is out of stock`);
        }
    }

    if (stockErrors.length > 0) {
        return res.status(400).json({ message: 'Stock issues found', errors: stockErrors });
    }

    let existingOrder = await Order.findOne({ 
        user, 
        isPurchased: false,
        status: { $in: ['pending', 'confirmed'] }  
    });

    if (existingOrder) {
        for (const cartItem of cart.items) {
            const existingItemIndex = existingOrder.items.findIndex(
                orderItem => orderItem.product.toString() === cartItem.product._id.toString()
            );

            if (existingItemIndex > -1) {
                existingOrder.items[existingItemIndex].quantity += cartItem.quantity;
                existingOrder.items[existingItemIndex].price = cartItem.price;
            } else {
                existingOrder.items.push({
                    product: cartItem.product._id,
                    quantity: cartItem.quantity,
                    price: cartItem.price
                });
            }
        }

        existingOrder.orderedAt = new Date(); 
        await existingOrder.save();

        cart.items = [];
        await cart.save();

        res.status(200).json({ 
            message: 'Existing order updated with new items', 
            data: existingOrder 
        });

    } else {
        const orderItems = cart.items.map(item => ({
            product: item.product._id,
            quantity: item.quantity,
            price: item.price
        }));

        const newOrder = new Order({ user, items: orderItems });
        await newOrder.save();

        cart.items = [];
        await cart.save();

        res.status(201).json({ 
            message: 'New order placed successfully', 
            data: newOrder 
        });
    }
});

exports.updateOrderStatus = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({
            message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
        });
    }

    const order = await Order.findById(id);
    if (!order) {
        return res.status(404).json({ message: 'Order not found' });
    }

    if (order.isPurchased && status === 'cancelled') {
        return res.status(400).json({ 
            message: 'Cannot cancel order that has been purchased. Use refund instead.' 
        });
    }

    order.status = status;
    await order.save();

    res.status(200).json({ message: 'Order status updated', data: order });
});

exports.cancelOrder = catchAsync(async (req, res) => {
    const { id } = req.params;
    const user = req.user._id;

    const order = await Order.findOne({ _id: id, user });
    if (!order) {
        return res.status(404).json({ message: 'Order not found' });
    }

    if (order.isPurchased) {
        return res.status(400).json({
            message: 'Cannot cancel purchased order. Contact support for refund.'
        });
    }

    if (!['pending', 'confirmed'].includes(order.status)) {
        return res.status(400).json({
            message: 'Order cannot be cancelled after it has been shipped'
        });
    }

    order.status = 'cancelled';
    await order.save();

    res.status(200).json({ message: 'Order cancelled successfully', data: order });
});

exports.orderList = catchAsync(async (req, res) => {
    const orders = await Order.find()
        .populate('items.product', 'name price stock')
        .populate('user', 'name email -_id')
        .sort({ createdAt: -1 });

    res.status(200).json({ message: 'All orders', data: orders });
});
