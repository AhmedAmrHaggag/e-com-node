const mongoose = require('mongoose');

const faqItemSchema = new mongoose.Schema({
    question: {
        type: String,
        required: [true, 'Question is required'],
        trim: true,
        minlength: [5, 'Question must be at least 5 characters']
    },
    answer: {
        type: String,
        required: [true, 'Answer is required'],
        trim: true,
        minlength: [10, 'Answer must be at least 10 characters']
    }
}, { _id: false });

const faqCategorySchema = new mongoose.Schema({
    label: {
        type: String,
        required: [true, 'Category label is required'],
        trim: true,
        minlength: [3, 'Label must be at least 3 characters']
    },
    category: {
        type: String,
        required: [true, 'Category slug is required'],
        trim: true,
        lowercase: true,
        unique: true
    },
    icon: {
        type: String,
        required: [true, 'Icon is required'],
        default: 'info'
    },
    order: {
        type: Number,
        default: 0
    },
    isVisible: {
        type: Boolean,
        default: true
    },
    items: {
        type: [faqItemSchema],
        validate: {
            validator: (arr) => arr.length >= 1,
            message: 'A category must have at least one FAQ item'
        }
    }
}, { timestamps: true });

module.exports = mongoose.model('FaqCategory', faqCategorySchema);