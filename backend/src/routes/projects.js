const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/projectController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);

router.post('/',
  body('name').trim().notEmpty().withMessage('Project name is required'),
  body('color').optional().isIn(['indigo', 'violet', 'sky', 'green', 'amber', 'coral', 'rose']),
  body('dueDate').optional().isDate(),
  ctrl.create
);

router.put('/:id',
  body('name').optional().trim().notEmpty(),
  body('color').optional().isIn(['indigo', 'violet', 'sky', 'green', 'amber', 'coral', 'rose']),
  body('dueDate').optional().isDate(),
  ctrl.update
);

router.delete('/:id', ctrl.remove);

router.post('/:id/members', body('userId').notEmpty(), ctrl.addMember);
router.delete('/:id/members/:userId', ctrl.removeMember);

module.exports = router;
