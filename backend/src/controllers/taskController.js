const { validationResult } = require('express-validator');
const { Task, User, Project, ProjectMember } = require('../models');

const taskIncludes = [
  { model: User, as: 'assignee', attributes: ['id', 'name', 'email', 'avatar'] },
  { model: User, as: 'createdBy', attributes: ['id', 'name', 'email', 'avatar'] },
  { model: Project, as: 'project', attributes: ['id', 'name', 'color'] },
];

async function checkProjectAccess(projectId, userId, role) {
  const project = await Project.findByPk(projectId);
  if (!project) return { error: 'Project not found', status: 404 };
  if (role !== 'admin') {
    const membership = await ProjectMember.findOne({ where: { projectId, userId } });
    if (!membership) return { error: 'Access denied', status: 403 };
  }
  return { project };
}

// GET /projects/:projectId/tasks
exports.getByProject = async (req, res) => {
  try {
    const access = await checkProjectAccess(req.params.projectId, req.user.id, req.user.role);
    if (access.error) return res.status(access.status).json({ error: access.error });

    const { status, priority, assigneeId } = req.query;
    const where = { projectId: req.params.projectId };
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assigneeId) where.assigneeId = assigneeId;

    const tasks = await Task.findAll({ where, include: taskIncludes, order: [['createdAt', 'DESC']] });
    res.json({ tasks });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /tasks (all tasks the user can see)
exports.getAll = async (req, res) => {
  try {
    let projectIds;
    if (req.user.role === 'admin') {
      const projects = await Project.findAll({ attributes: ['id'] });
      projectIds = projects.map(p => p.id);
    } else {
      const memberships = await ProjectMember.findAll({ where: { userId: req.user.id }, attributes: ['projectId'] });
      projectIds = memberships.map(m => m.projectId);
    }

    const { status, priority } = req.query;
    const where = { projectId: projectIds };
    if (status) where.status = status;
    if (priority) where.priority = priority;

    const tasks = await Task.findAll({ where, include: taskIncludes, order: [['createdAt', 'DESC']] });
    res.json({ tasks });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// POST /projects/:projectId/tasks
exports.create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const access = await checkProjectAccess(req.params.projectId, req.user.id, req.user.role);
    if (access.error) return res.status(access.status).json({ error: access.error });

    const { title, description, status, priority, dueDate, assigneeId } = req.body;

    // Validate assignee is project member if provided
    if (assigneeId) {
      const isMember = await ProjectMember.findOne({ where: { projectId: req.params.projectId, userId: assigneeId } });
      if (!isMember && req.user.role !== 'admin') {
        return res.status(400).json({ error: 'Assignee must be a project member' });
      }
    }

    const task = await Task.create({
      title, description, status, priority, dueDate,
      projectId: req.params.projectId,
      assigneeId: assigneeId || null,
      createdById: req.user.id,
    });

    const full = await Task.findByPk(task.id, { include: taskIncludes });
    res.status(201).json({ task: full });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// PUT /tasks/:id
exports.update = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const task = await Task.findByPk(req.params.id, { include: taskIncludes });
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const access = await checkProjectAccess(task.projectId, req.user.id, req.user.role);
    if (access.error) return res.status(access.status).json({ error: access.error });

    const { title, description, status, priority, dueDate, assigneeId } = req.body;
    await task.update({ title, description, status, priority, dueDate, assigneeId });

    const updated = await Task.findByPk(task.id, { include: taskIncludes });
    res.json({ task: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// DELETE /tasks/:id
exports.remove = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const project = await Project.findByPk(task.projectId);
    if (req.user.role !== 'admin' && project.ownerId !== req.user.id && task.createdById !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await task.destroy();
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
