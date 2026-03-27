const express = require('express');
const router = express.Router();
const { upload } = require('../middleware/upload.middleware');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const {
    getAllTestimonials,
    getTestimonialById,
    createTestimonial,
    updateTestimonial,
    toggleVisibility,
    deleteTestimonial,
} = require('../controllers/testimonial.controller');

router.get('/', getAllTestimonials);
router.get('/:id', getTestimonialById);

router.post(
    '/',
    authenticate,
    authorize('admin'),
    upload.single('clientImage'),
    createTestimonial
);

router.put(
    '/:id',
    authenticate,
    authorize('admin'),
    upload.single('clientImage'),
    updateTestimonial
);

router.patch(
    '/:id/visibility',
    authenticate,
    authorize('admin'),
    toggleVisibility
);

router.delete('/:id', authenticate, authorize('admin'), deleteTestimonial);

module.exports = router;