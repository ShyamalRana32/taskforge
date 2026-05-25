const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/taskController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

// All tasks (across projects visible to user)
router.get('/', ctrl.getAll);

// Tasks by project
router.get('/project/:projectId', ctrl.getByProject);

// Create task in project
router.post('/project/:projectId',
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('status').optional().isIn(['todo', 'in_progress', 'done']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('dueDate').optional().isDate(),
  ctrl.create
);

// Update task
router.put('/:id',
  body('title').optional().trim().notEmpty(),
  body('status').optional().isIn(['todo', 'in_progress', 'done']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('dueDate').optional().isDate(),
  ctrl.update
);

// Delete task
router.delete('/:id', ctrl.remove);

module.exports = router;
