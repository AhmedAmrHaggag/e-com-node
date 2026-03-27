const express = require('express');
const router = express.Router();
const { getContact, addContact, updateContact, deleteContact } = require('../controllers/contact.controller');
const{authenticate} = require('../middleware/auth.middleware');
const {authorize} = require('../middleware/role.middleware');

router.get('/', getContact);
router.post('/',authenticate,authorize('admin'), addContact);
router.put('/:id',authenticate,authorize('admin'), updateContact);
router.delete('/:id',authenticate,authorize('admin'), deleteContact);

module.exports = router;