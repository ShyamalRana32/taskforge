const router = require('express').Router();
const ctrl = require('../controllers/userController');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.use(authenticate);

router.get('/stats', ctrl.stats);
router.get('/', requireAdmin, ctrl.getAll);
router.put('/:id/role', requireAdmin, ctrl.updateRole);
router.delete('/:id', requireAdmin, ctrl.remove);

module.exports = router;
