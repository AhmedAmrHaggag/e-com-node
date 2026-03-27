const FaqCategory = require('../models/Faq.model');
const AppError = require('../utlitis/err.utlitis');

exports.getAllFaqs = async (req, res, next) => {
    try {
        const faqs = await FaqCategory.find().sort({ order: 1, createdAt: 1 });
        res.json(faqs);
    } catch (err) {
        next(err);
    }
};

exports.getFaqById = async (req, res, next) => {
    try {
        const faq = await FaqCategory.findById(req.params.id);
        if (!faq) return next(new AppError('FAQ category not found', 404));
        res.json(faq);
    } catch (err) {
        next(err);
    }
};

exports.createFaqCategory = async (req, res, next) => {
    try {
        const { label, category, icon, order, isVisible, items } = req.body;

        if (!label || !category || !items || !Array.isArray(items) || items.length === 0) {
            return next(new AppError('label, category, and at least one item are required', 400));
        }

        for (const item of items) {
            if (!item.question || item.question.trim().length < 5) {
                return next(new AppError('Each question must be at least 5 characters', 400));
            }
            if (!item.answer || item.answer.trim().length < 10) {
                return next(new AppError('Each answer must be at least 10 characters', 400));
            }
        }

        const existing = await FaqCategory.findOne({ category: category.toLowerCase() });
        if (existing) return next(new AppError('A category with this slug already exists', 400));

        const faq = await FaqCategory.create({
            label,
            category,
            icon: icon || 'info',
            order: order ?? 0,
            isVisible: isVisible !== undefined ? isVisible : true,
            items
        });

        res.status(201).json(faq);
    } catch (err) {
        next(err);
    }
};

exports.updateFaqCategory = async (req, res, next) => {
    try {
        const { label, category, icon, order, isVisible, items } = req.body;

        if (items !== undefined) {
            if (!Array.isArray(items) || items.length === 0) {
                return next(new AppError('items must be a non-empty array', 400));
            }
            for (const item of items) {
                if (!item.question || item.question.trim().length < 5) {
                    return next(new AppError('Each question must be at least 5 characters', 400));
                }
                if (!item.answer || item.answer.trim().length < 10) {
                    return next(new AppError('Each answer must be at least 10 characters', 400));
                }
            }
        }

        if (category) {
            const existing = await FaqCategory.findOne({
                category: category.toLowerCase(),
                _id: { $ne: req.params.id }
            });
            if (existing) return next(new AppError('A category with this slug already exists', 400));
        }

        const updateFields = {};
        if (label !== undefined)     updateFields.label     = label;
        if (category !== undefined)  updateFields.category  = category;
        if (icon !== undefined)      updateFields.icon      = icon;
        if (order !== undefined)     updateFields.order     = order;
        if (isVisible !== undefined) updateFields.isVisible = isVisible;
        if (items !== undefined)     updateFields.items     = items;

        const faq = await FaqCategory.findByIdAndUpdate(
            req.params.id,
            updateFields,
            { new: true, runValidators: true }
        );

        if (!faq) return next(new AppError('FAQ category not found', 404));

        res.json(faq);
    } catch (err) {
        next(err);
    }
};

exports.deleteFaqCategory = async (req, res, next) => {
    try {
        const faq = await FaqCategory.findByIdAndDelete(req.params.id);
        if (!faq) return next(new AppError('FAQ category not found', 404));
        res.json({ message: 'FAQ category deleted successfully' });
    } catch (err) {
        next(err);
    }
};