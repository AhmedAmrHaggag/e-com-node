
const express = require('express');
const router = express.Router();
const {
    createPurchase,
    userPurchases,
    purchasesList,
    softDeletePurchase,
    restorePurchase
} = require('../controllers/purchase.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.get('/userPurchase', authenticate, authorize('user'), userPurchases);
router.post('/', authenticate, authorize('user'), createPurchase);
router.delete('/:id', authenticate, authorize('user'), softDeletePurchase);  
router.patch('/restore/:id', authenticate, authorize('admin'), restorePurchase);  
router.get('/', authenticate, authorize('admin'), purchasesList);  

module.exports = router;
