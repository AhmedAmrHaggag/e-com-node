const express = require('express');
const router = express.Router();
const {
    getOrders,
    makeOrder,
    orderList,
    updateOrderStatus,
    cancelOrder
} = require('../controllers/order.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.get('/userOrder', authenticate, authorize('user'), getOrders);
router.post('/', authenticate, authorize('user'), makeOrder);          
router.patch('/cancel/:id', authenticate, authorize('user'), cancelOrder);
router.get('/', authenticate, authorize('admin'), orderList);
router.patch('/status/:id', authenticate, authorize('admin'), updateOrderStatus);

module.exports = router;
