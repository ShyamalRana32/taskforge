const { User, Project, ProjectMember, Task } = require('./models');

async function seed() {
  const count = await User.count();
  if (count > 0) return; // Already seeded

  console.log('🌱 Seeding database...');

  // Users
  const admin = await User.create({ name: 'Alice Admin', email: 'admin@demo.com', password: 'admin123', role: 'admin' });
  const bob   = await User.create({ name: 'Bob Builder',  email: 'bob@demo.com',   password: 'bob123',   role: 'member' });
  const carol = await User.create({ name: 'Carol Chan',   email: 'carol@demo.com', password: 'carol123', role: 'member' });

  // Projects
  const p1 = await Project.create({ name: 'Website Redesign', description: 'Full overhaul of company website', color: 'indigo', dueDate: '2026-07-30', ownerId: admin.id });
  const p2 = await Project.create({ name: 'Mobile App v2',    description: 'iOS & Android app second version', color: 'violet', dueDate: '2026-08-15', ownerId: admin.id });
  const p3 = await Project.create({ name: 'API Integration',  description: 'Connect third-party payment gateway', color: 'sky', dueDate: '2026-06-10', ownerId: bob.id });

  // Members
  for (const [pId, uId] of [
    [p1.id, admin.id], [p1.id, bob.id], [p1.id, carol.id],
    [p2.id, admin.id], [p2.id, carol.id],
    [p3.id, bob.id], [p3.id, admin.id],
  ]) {
    await ProjectMember.create({ projectId: pId, userId: uId });
  }

  // Tasks for p1
  await Task.bulkCreate([
    { title: 'Design mockups', description: 'Figma wireframes for all pages', status: 'done', priority: 'high', dueDate: '2026-05-20', projectId: p1.id, assigneeId: bob.id, createdById: admin.id },
    { title: 'Frontend development', description: 'Build React components', status: 'in_progress', priority: 'high', dueDate: '2026-07-01', projectId: p1.id, assigneeId: carol.id, createdById: admin.id },
    { title: 'SEO audit', description: 'Review meta tags & schema', status: 'todo', priority: 'medium', dueDate: '2026-07-15', projectId: p1.id, assigneeId: admin.id, createdById: admin.id },
    { title: 'Accessibility review', description: 'WCAG 2.1 compliance check', status: 'todo', priority: 'low', dueDate: '2026-07-20', projectId: p1.id, assigneeId: bob.id, createdById: admin.id },
  ]);

  // Tasks for p2
  await Task.bulkCreate([
    { title: 'User auth flows', description: 'Login, signup, reset password', status: 'in_progress', priority: 'high', dueDate: '2026-06-01', projectId: p2.id, assigneeId: carol.id, createdById: admin.id },
    { title: 'Push notifications', description: 'FCM integration', status: 'todo', priority: 'medium', dueDate: '2026-07-10', projectId: p2.id, assigneeId: admin.id, createdById: admin.id },
    { title: 'App store submission', description: 'Prepare store listings', status: 'todo', priority: 'low', dueDate: '2026-08-10', projectId: p2.id, assigneeId: carol.id, createdById: admin.id },
  ]);

  // Tasks for p3 (some overdue)
  await Task.bulkCreate([
    { title: 'Stripe webhook setup', description: 'Handle payment events', status: 'in_progress', priority: 'high', dueDate: '2026-05-15', projectId: p3.id, assigneeId: bob.id, createdById: bob.id },
    { title: 'Payment testing', description: 'Test all card scenarios', status: 'todo', priority: 'high', dueDate: '2026-05-20', projectId: p3.id, assigneeId: admin.id, createdById: bob.id },
    { title: 'API Documentation', description: 'Write docs for developers', status: 'todo', priority: 'medium', dueDate: '2026-06-05', projectId: p3.id, assigneeId: bob.id, createdById: bob.id },
  ]);

  console.log('✅ Seed complete. Demo accounts:');
  console.log('   admin@demo.com / admin123  (Admin)');
  console.log('   bob@demo.com   / bob123    (Member)');
  console.log('   carol@demo.com / carol123  (Member)');
}

module.exports = seed;
