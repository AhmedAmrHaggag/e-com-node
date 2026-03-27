const {createUser,getUsers,updateUser,deleteUser} = require('../controllers/user.controller');
const express = require('express');
const router = express.Router();

const {authenticate}= require('../middleware/auth.middleware');
const {authorize} = require('../middleware/role.middleware');

router.post('/createAdmin',authenticate,authorize('admin'),createUser('admin'));
router.delete('/:id',authenticate,authorize('admin'),deleteUser);
router.post('/',createUser('user'));
router.get('/',getUsers);
router.put('/userDetails/:id',authenticate,authorize('user'),updateUser);



module.exports = router;