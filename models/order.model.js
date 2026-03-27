
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: [1, 'Quantity must be at least 1']
    },
    price: {
        type: Number,
        required: true,
        min: [0, 'Price cannot be negative']
    }
}, { _id: true });

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    items: {
        type: [orderItemSchema],
        validate: {
            validator: (arr) => arr.length > 0,
            message: 'Order must have at least one item'
        }
    },
    totalPrice: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
        default: 'pending'
    },
    isPurchased: {          
        type: Boolean,
        default: false
    },
    orderedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

orderSchema.pre('save', function (next) {
    this.totalPrice = this.items.reduce((acc, item) => {
        return acc + item.price * item.quantity;
    }, 0);
    next;
});

module.exports = mongoose.model('Order', orderSchema);
