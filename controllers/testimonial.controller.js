const Testimonial = require('../models/testimonials.model');
const AppError = require('../utlitis/err.utlitis');

exports.getAllTestimonials = async (req, res, next) => {
  try {
    const testimonials = await Testimonial.find().sort({ createdAt: -1 });
    res.json({ data: testimonials });
  } catch (err) {
    next(err);
  }
};

exports.getTestimonialById = async (req, res, next) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) return next(new AppError('Testimonial not found', 404));
    res.json({ data: testimonial });
  } catch (err) {
    next(err);
  }
};

exports.createTestimonial = async (req, res, next) => {
  try {
    const { clientName, clientRole, clientCompany, message, rating, isVisible } = req.body;

    
    if (!clientName || !clientRole || !message || rating === undefined) {
      return next(new AppError('clientName, clientRole, message, and rating are required', 400));
    }
    if (rating < 1 || rating > 5) {
      return next(new AppError('Rating must be between 1 and 5', 400));
    }
    if (message.length < 10) {
      return next(new AppError('Message must be at least 10 characters', 400));
    }

    const clientImage = req.file ? req.file.filename : '';

    const testimonial = await Testimonial.create({
      clientName,
      clientImage,
      clientRole,
      clientCompany: clientCompany || '',
      message,
      rating: Number(rating),
      isVisible: isVisible !== undefined ? isVisible === 'true' || isVisible === true : true,
    });

    res.status(201).json({ data: testimonial });
  } catch (err) {
    next(err);
  }
};

exports.updateTestimonial = async (req, res, next) => {
  try {
    const { clientName, clientRole, clientCompany, message, rating, isVisible } = req.body;

    if (rating !== undefined && (Number(rating) < 1 || Number(rating) > 5)) {
      return next(new AppError('Rating must be between 1 and 5', 400));
    }
    if (message !== undefined && message.length < 10) {
      return next(new AppError('Message must be at least 10 characters', 400));
    }

    const updateFields = {};
    if (clientName !== undefined) updateFields.clientName = clientName;
    if (clientRole !== undefined) updateFields.clientRole = clientRole;
    if (clientCompany !== undefined) updateFields.clientCompany = clientCompany;
    if (message !== undefined) updateFields.message = message;
    if (rating !== undefined) updateFields.rating = Number(rating);
    if (isVisible !== undefined)
      updateFields.isVisible = isVisible === 'true' || isVisible === true;
    if (req.file) updateFields.clientImage = req.file.filename;

    const testimonial = await Testimonial.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true, runValidators: true }
    );

    if (!testimonial) return next(new AppError('Testimonial not found', 404));

    res.json({ data: testimonial });
  } catch (err) {
    next(err);
  }
};

exports.toggleVisibility = async (req, res, next) => {
  try {
    const { isVisible } = req.body;

    if (isVisible === undefined) {
      return next(new AppError('isVisible field is required', 400));
    }

    const testimonial = await Testimonial.findByIdAndUpdate(
      req.params.id,
      { isVisible },
      { new: true }
    );

    if (!testimonial) return next(new AppError('Testimonial not found', 404));

    res.json({ data: testimonial });
  } catch (err) {
    next(err);
  }
};

exports.deleteTestimonial = async (req, res, next) => {
  try {
    const testimonial = await Testimonial.findByIdAndDelete(req.params.id);
    if (!testimonial) return next(new AppError('Testimonial not found', 404));
    res.json({ message: 'Testimonial deleted successfully' });
  } catch (err) {
    next(err);
  }
};