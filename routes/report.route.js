const express = require ('express');
const router = express.Router();
const {getSalesReport} = require('../controllers/report.controller');
const {authenticate}= require('../middleware/auth.middleware');
const {authorize}= require('../middleware/role.middleware');


router.get('/',authenticate,authorize('admin'),getSalesReport);

module.exports = router;