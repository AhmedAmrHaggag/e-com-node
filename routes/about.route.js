const express = require('express');
const router = express.Router();
const {upload} = require('../middleware/upload.middleware');
const{authenticate} = require('../middleware/auth.middleware');
const {authorize} = require('../middleware/role.middleware');
const { getAbout, updateAbout, deleteAbout } = require('../controllers/about.controller');

router.get('/', getAbout);

router.put('/:id',authenticate,authorize('admin'),upload.single('img'), updateAbout);
router.delete('/:id', deleteAbout);

module.exports = router;