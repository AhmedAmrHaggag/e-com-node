

const Purchase = require('../models/purchase.model');
const Order = require('../models/order.model');
const Product = require('../models/product.model');
const catchAsync = require('../utlitis/catch-async.utlitis');

exports.createPurchase = catchAsync(async (req, res) => {
    const { orderId, paymentMethod } = req.body;
    const user = req.user._id;

    if (!orderId) {
        return res.status(400).json({ message: 'orderId is required' });
    }

    const validMethods = ['cash', 'card', 'online'];
    if (paymentMethod && !validMethods.includes(paymentMethod)) {
        return res.status(400).json({
            message: `Invalid payment method. Must be one of: ${validMethods.join(', ')}`
        });
    }

    const order = await Order.findOne({ _id: orderId, user }).populate('items.product');
    if (!order) {
        return res.status(404).json({ message: 'Order not found' });
    }

    if (order.isPurchased) {
        return res.status(400).json({ message: 'This order has already been purchased' });
    }

    if (!['pending', 'confirmed'].includes(order.status)) {
        return res.status(400).json({
            message: 'Only pending or confirmed orders can be purchased'
        });
    }

    const stockErrors = [];
    for (const item of order.items) {
        const product = item.product;
        if (!product) {
            stockErrors.push(`A product in your order no longer exists`);
            continue;
        }
        if (product.stock < item.quantity) {
            stockErrors.push(
                `"${product.name}" only has ${product.stock} item(s) in stock, you ordered ${item.quantity}`
            );
        }
    }

    if (stockErrors.length > 0) {
        return res.status(400).json({ message: 'Stock issues found', errors: stockErrors });
    }

    for (const item of order.items) {
        const updatedProduct = await Product.findByIdAndUpdate(
            item.product._id, 
            { $inc: { stock: -item.quantity } },
            { new: true }
        );

        if (updatedProduct.stock < 0) {
            await Product.findByIdAndUpdate(item.product._id, { 
                $inc: { stock: item.quantity } 
            });
            return res.status(400).json({
                message: `Insufficient stock for "${item.product.name}". Purchase failed.`
            });
        }
    }

    const purchaseItems = order.items.map(item => ({
        product: item.product._id,
        quantity: item.quantity,
        price: item.price
    }));

    const purchase = await Purchase.create({
        user,
        order: orderId,
        items: purchaseItems,
        totalPrice: order.totalPrice,
        paymentMethod: paymentMethod || 'cash'
    });

    order.isPurchased = true;
    order.status = 'delivered';
    await order.save();

    res.status(201).json({ message: 'Purchase completed successfully', data: purchase });
});

exports.userPurchases = catchAsync(async (req, res) => {
    const user = req.user._id;

    const purchases = await Purchase.find({ user, isDeleted: false })
        .populate('items.product', 'name price stock')
        .populate('order', 'status orderedAt')
        .sort({ createdAt: -1 });

    res.status(200).json({ message: 'User purchases', data: purchases });
});

exports.softDeletePurchase = catchAsync(async (req, res) => {
    const { id } = req.params;
    const user = req.user._id;

    const purchase = await Purchase.findOne({ _id: id, user });
    if (!purchase) {
        return res.status(404).json({ message: 'Purchase not found' });
    }

    if (purchase.isDeleted) {
        return res.status(400).json({ message: 'Purchase is already deleted' });
    }

    for (const item of purchase.items) {
        await Product.findByIdAndUpdate(item.product, {
            $inc: { stock: item.quantity }
        });
    }

    purchase.isDeleted = true;
    purchase.deletedAt = new Date();
    await purchase.save();

    res.status(200).json({ message: 'Purchase deleted and stock restored successfully' });
});

exports.restorePurchase = catchAsync(async (req, res) => {
    const { id } = req.params;

    const purchase = await Purchase.findById(id).populate('items.product');
    if (!purchase) {
        return res.status(404).json({ message: 'Purchase not found' });
    }

    if (!purchase.isDeleted) {
        return res.status(400).json({ message: 'Purchase is not deleted' });
    }

    const stockErrors = [];
    for (const item of purchase.items) {
        const product = item.product;
        if (!product) {
            stockErrors.push(`Product no longer exists`);
            continue;
        }
        if (product.stock < item.quantity) {
            stockErrors.push(
                `"${product.name}" only has ${product.stock} item(s) in stock, need ${item.quantity} to restore purchase`
            );
        }
    }

    if (stockErrors.length > 0) {
        return res.status(400).json({ 
            message: 'Cannot restore purchase due to insufficient stock', 
            errors: stockErrors 
        });
    }

    for (const item of purchase.items) {
        await Product.findByIdAndUpdate(item.product._id, {
            $inc: { stock: -item.quantity }
        });
    }

    purchase.isDeleted = false;
    purchase.deletedAt = null;
    await purchase.save();

    res.status(200).json({ message: 'Purchase restored successfully', data: purchase });
});

exports.purchasesList = catchAsync(async (req, res) => {
    const { includeDeleted } = req.query;

    const filter = includeDeleted === 'true' ? {} : { isDeleted: false };

    const purchases = await Purchase.find(filter)
        .populate('items.product', 'name price stock')
        .populate('user', 'name email -_id')
        .populate('order', 'status isPurchased')
        .sort({ createdAt: -1 });

    res.status(200).json({ message: 'All purchases', data: purchases });
});

