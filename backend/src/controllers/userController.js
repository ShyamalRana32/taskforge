const { User, Project, Task, ProjectMember } = require('../models');
const { validationResult } = require('express-validator');

// GET /users
exports.getAll = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'avatar', 'createdAt'],
      order: [['createdAt', 'ASC']],
    });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// PUT /users/:id/role  (admin only)
exports.updateRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['admin', 'member'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }
    if (req.params.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot change your own role' });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    await user.update({ role });
    res.json({ user: user.toSafeJSON() });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// DELETE /users/:id  (admin only)
exports.remove = async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    await ProjectMember.destroy({ where: { userId: req.params.id } });
    await user.destroy();
    res.json({ message: 'User removed' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /users/stats  — dashboard data
exports.stats = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    let projectIds;
    if (role === 'admin') {
      const all = await Project.findAll({ attributes: ['id'] });
      projectIds = all.map(p => p.id);
    } else {
      const mem = await ProjectMember.findAll({ where: { userId }, attributes: ['projectId'] });
      projectIds = mem.map(m => m.projectId);
    }

    const tasks = await Task.findAll({ where: { projectId: projectIds } });
    const today = new Date();

    const stats = {
      projects: projectIds.length,
      totalTasks: tasks.length,
      todo: tasks.filter(t => t.status === 'todo').length,
      inProgress: tasks.filter(t => t.status === 'in_progress').length,
      done: tasks.filter(t => t.status === 'done').length,
      overdue: tasks.filter(t => t.dueDate && new Date(t.dueDate) < today && t.status !== 'done').length,
    };

    res.json({ stats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
