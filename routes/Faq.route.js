const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const {
    getAllFaqs,
    getFaqById,
    createFaqCategory,
    updateFaqCategory,
    deleteFaqCategory
} = require('../controllers/Faq.controller');

router.get('/', getAllFaqs);
router.get('/:id', getFaqById);

router.post('/',    authenticate, authorize('admin'), createFaqCategory);
router.put('/:id',  authenticate, authorize('admin'), updateFaqCategory);
router.delete('/:id', authenticate, authorize('admin'), deleteFaqCategory);

module.exports = router;