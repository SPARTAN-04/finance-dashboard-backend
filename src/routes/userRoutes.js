const express = require('express');
const router = express.Router();
const { getUsers, updateRole, updateStatus } = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

// Only allow Admin to manage users
router.use(protect);
router.use(authorize('Admin'));

router.route('/')
  .get(getUsers);

router.route('/:id/role')
  .patch(updateRole);

router.route('/:id/status')
  .patch(updateStatus);

module.exports = router;
