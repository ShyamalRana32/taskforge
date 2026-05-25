const { validationResult } = require('express-validator');
const { Project, User, ProjectMember, Task } = require('../models');
const { Op } = require('sequelize');

const memberIncludes = [
  { model: User, as: 'owner', attributes: ['id', 'name', 'email', 'avatar', 'role'] },
  { model: User, as: 'members', attributes: ['id', 'name', 'email', 'avatar', 'role'], through: { attributes: [] } },
];

// GET /projects
exports.getAll = async (req, res) => {
  try {
    let projects;
    if (req.user.role === 'admin') {
      projects = await Project.findAll({ include: memberIncludes, order: [['createdAt', 'DESC']] });
    } else {
      projects = await Project.findAll({
        include: memberIncludes,
        where: {
          [Op.or]: [
            { ownerId: req.user.id },
            { '$members.id$': req.user.id },
          ],
        },
        order: [['createdAt', 'DESC']],
      });
    }
    res.json({ projects });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /projects/:id
exports.getOne = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id, { include: memberIncludes });
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const isMember = project.members.some(m => m.id === req.user.id);
    if (req.user.role !== 'admin' && !isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Attach task stats
    const tasks = await Task.findAll({ where: { projectId: project.id } });
    const stats = {
      total: tasks.length,
      todo: tasks.filter(t => t.status === 'todo').length,
      in_progress: tasks.filter(t => t.status === 'in_progress').length,
      done: tasks.filter(t => t.status === 'done').length,
      overdue: tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length,
    };

    res.json({ project, stats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// POST /projects
exports.create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { name, description, color, dueDate } = req.body;
    const project = await Project.create({ name, description, color, dueDate, ownerId: req.user.id });

    // Add creator as member
    await ProjectMember.create({ projectId: project.id, userId: req.user.id });

    const full = await Project.findByPk(project.id, { include: memberIncludes });
    res.status(201).json({ project: full });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// PUT /projects/:id
exports.update = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const project = await Project.findByPk(req.params.id, { include: memberIncludes });
    if (!project) return res.status(404).json({ error: 'Project not found' });

    if (req.user.role !== 'admin' && project.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Only the owner or admin can edit this project' });
    }

    const { name, description, color, dueDate } = req.body;
    await project.update({ name, description, color, dueDate });

    const updated = await Project.findByPk(project.id, { include: memberIncludes });
    res.json({ project: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// DELETE /projects/:id
exports.remove = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    if (req.user.role !== 'admin' && project.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Only the owner or admin can delete this project' });
    }

    await Task.destroy({ where: { projectId: project.id } });
    await ProjectMember.destroy({ where: { projectId: project.id } });
    await project.destroy();

    res.json({ message: 'Project deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// POST /projects/:id/members
exports.addMember = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id, { include: memberIncludes });
    if (!project) return res.status(404).json({ error: 'Project not found' });

    if (req.user.role !== 'admin' && project.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { userId } = req.body;
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const exists = await ProjectMember.findOne({ where: { projectId: project.id, userId } });
    if (exists) return res.status(409).json({ error: 'User is already a member' });

    await ProjectMember.create({ projectId: project.id, userId });

    const updated = await Project.findByPk(project.id, { include: memberIncludes });
    res.json({ project: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// DELETE /projects/:id/members/:userId
exports.removeMember = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    if (req.user.role !== 'admin' && project.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (req.params.userId === project.ownerId) {
      return res.status(400).json({ error: 'Cannot remove the project owner' });
    }

    await ProjectMember.destroy({ where: { projectId: project.id, userId: req.params.userId } });

    const updated = await Project.findByPk(project.id, {
      include: memberIncludes,
    });
    res.json({ project: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
