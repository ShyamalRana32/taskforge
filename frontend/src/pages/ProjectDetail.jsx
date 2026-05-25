import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Btn, Modal, Input, Textarea, Select, Spinner, Avatar, StatusBadge, PriorityBadge, Badge } from '../components/UI';
import toast from 'react-hot-toast';

const STATUS_COLS = [
  { key: 'todo',        label: 'To Do',       dot: '#94a3b8', bg: '#f8fafc' },
  { key: 'in_progress', label: 'In Progress',  dot: '#7c3aed', bg: '#faf8ff' },
  { key: 'done',        label: 'Done',         dot: '#16a34a', bg: '#f8fdf9' },
];

const COLOR_MAP = {
  indigo: { bg: '#eef2ff', text: '#3730a3', bar: '#4f46e5' },
  violet: { bg: '#f5f3ff', text: '#5b21b6', bar: '#7c3aed' },
  sky:    { bg: '#f0f9ff', text: '#075985', bar: '#0284c7' },
  green:  { bg: '#f0fdf4', text: '#166534', bar: '#16a34a' },
  amber:  { bg: '#fffbeb', text: '#92400e', bar: '#d97706' },
  coral:  { bg: '#fff1f0', text: '#9f1239', bar: '#f43f5e' },
  rose:   { bg: '#fff1f2', text: '#9f1239', bar: '#e11d48' },
};

const EMPTY_TASK = { title: '', description: '', status: 'todo', priority: 'medium', dueDate: '', assigneeId: '' };

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('kanban');

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [taskForm, setTaskForm] = useState(EMPTY_TASK);
  const [taskErrors, setTaskErrors] = useState({});
  const [savingTask, setSavingTask] = useState(false);

  const [showMembersModal, setShowMembersModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [projForm, setProjForm] = useState({});

  const [statusFilter, setStatusFilter] = useState('all');

  const fetchAll = async () => {
    try {
      const [projRes, taskRes, usersRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/tasks/project/${id}`),
        api.get('/users'),
      ]);
      setProject(projRes.data.project);
      setTasks(taskRes.data.tasks);
      setUsers(projRes.data.project.members);
      setAllUsers(usersRes.data.users);
      setProjForm({
        name: projRes.data.project.name,
        description: projRes.data.project.description || '',
        color: projRes.data.project.color,
        dueDate: projRes.data.project.dueDate || '',
      });
    } catch (err) {
      toast.error('Project not found or access denied');
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, [id]);

  const canManage = project && (user.role === 'admin' || project.ownerId === user.id);
  const col = project ? (COLOR_MAP[project.color] || COLOR_MAP.indigo) : COLOR_MAP.indigo;

  const setTF = (k) => (e) => setTaskForm(f => ({ ...f, [k]: e.target.value }));

  function openNewTask(status = 'todo') {
    setEditTask(null);
    setTaskForm({ ...EMPTY_TASK, status, assigneeId: user.id });
    setTaskErrors({});
    setShowTaskModal(true);
  }

  function openEditTask(task) {
    setEditTask(task);
    setTaskForm({
      title: task.title, description: task.description || '',
      status: task.status, priority: task.priority,
      dueDate: task.dueDate || '', assigneeId: task.assigneeId || '',
    });
    setTaskErrors({});
    setShowTaskModal(true);
  }

  async function saveTask(e) {
    e.preventDefault();
    if (!taskForm.title.trim()) { setTaskErrors({ title: 'Title required' }); return; }
    setSavingTask(true);
    try {
      if (editTask) {
        await api.put(`/tasks/${editTask.id}`, taskForm);
        toast.success('Task updated');
      } else {
        await api.post(`/tasks/project/${id}`, taskForm);
        toast.success('Task created');
      }
      setShowTaskModal(false);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save task');
    } finally {
      setSavingTask(false);
    }
  }

  async function deleteTask(taskId) {
    if (!confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      toast.success('Task deleted');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete task');
    }
  }

  async function updateStatus(taskId, status) {
    try {
      await api.put(`/tasks/${taskId}`, { status });
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t));
    } catch {
      toast.error('Failed to update status');
    }
  }

  async function saveProject(e) {
    e.preventDefault();
    try {
      await api.put(`/projects/${id}`, projForm);
      toast.success('Project updated');
      setShowEditModal(false);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update');
    }
  }

  async function addMember(userId) {
    try {
      await api.post(`/projects/${id}/members`, { userId });
      toast.success('Member added');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add member');
    }
  }

  async function removeMember(userId) {
    if (!confirm('Remove this member?')) return;
    try {
      await api.delete(`/projects/${id}/members/${userId}`);
      toast.success('Member removed');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to remove member');
    }
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><Spinner size={28}/></div>;

  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.status === 'done').length;
  const pct = totalTasks ? Math.round(doneTasks / totalTasks * 100) : 0;
  const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done');

  const filteredTasks = statusFilter === 'all' ? tasks : tasks.filter(t => t.status === statusFilter);
  const nonMembers = allUsers.filter(u => !users.some(m => m.id === u.id));

  return (
    <div className="fade-in" style={{ maxWidth: 1060 }}>
      {/* Back nav */}
      <button onClick={() => navigate('/projects')}
        style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer',
          fontSize: 14, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
        Back to Projects
      </button>

      {/* Header */}
      <div style={{ background: '#fff', borderRadius: 18, padding: '24px 28px', border: '1.5px solid #e2e8f0',
        marginBottom: 20, borderLeft: `5px solid ${col.bar}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ margin: '0 0 6px', fontSize: 24, fontWeight: 800, color: '#0f172a' }}>{project.name}</h1>
            <p style={{ margin: '0 0 14px', color: '#64748b', fontSize: 14 }}>{project.description || 'No description'}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 120, height: 8, background: '#f1f5f9', borderRadius: 4 }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: col.bar, borderRadius: 4, transition: 'width 0.5s' }}/>
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: col.text }}>{pct}% done</span>
              </div>
              <span style={{ fontSize: 13, color: '#64748b' }}>{totalTasks} tasks · {users.length} members</span>
              {project.dueDate && <span style={{ fontSize: 13, color: '#64748b' }}>Due {project.dueDate}</span>}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
            {canManage && <Btn size="sm" variant="secondary" onClick={() => setShowMembersModal(true)}>👥 Team</Btn>}
            {canManage && <Btn size="sm" variant="secondary" onClick={() => setShowEditModal(true)}>Edit</Btn>}
            <Btn size="sm" onClick={() => openNewTask()}>+ Add Task</Btn>
          </div>
        </div>
      </div>

      {/* Overdue banner */}
      {overdue.length > 0 && (
        <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 10, padding: '11px 16px',
          marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span>⚠️</span>
          <p style={{ margin: 0, fontSize: 14, color: '#dc2626' }}>
            <strong>{overdue.length} task{overdue.length > 1 ? 's are' : ' is'} overdue</strong>
            {' — '}{overdue.map(t => t.title).join(', ')}
          </p>
        </div>
      )}

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
        {[['kanban', 'Kanban'], ['list', 'List']].map(([v, l]) => (
          <button key={v} onClick={() => setActiveTab(v)}
            style={{ padding: '8px 18px', borderRadius: 9, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600,
              background: activeTab === v ? '#4f46e5' : '#f1f5f9',
              color: activeTab === v ? '#fff' : '#64748b', transition: 'all 0.15s' }}>
            {l}
          </button>
        ))}
        {activeTab === 'list' && (
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            style={{ marginLeft: 'auto', padding: '7px 12px', border: '1.5px solid #e2e8f0',
              borderRadius: 8, fontSize: 14, background: '#fff', cursor: 'pointer' }}>
            <option value="all">All Status</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        )}
      </div>

      {/* Kanban view */}
      {activeTab === 'kanban' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          {STATUS_COLS.map(col => {
            const colTasks = tasks.filter(t => t.status === col.key);
            return (
              <div key={col.key} style={{ background: col.bg, borderRadius: 14, padding: '16px 14px 10px',
                border: '1px solid #e2e8f0', minHeight: 400 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                  <span style={{ width: 9, height: 9, borderRadius: '50%', background: col.dot, display: 'inline-block' }}/>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{col.label}</span>
                  <span style={{ marginLeft: 'auto', fontSize: 12, background: '#fff', color: '#64748b',
                    padding: '2px 8px', borderRadius: 10, fontWeight: 600 }}>{colTasks.length}</span>
                </div>
                {colTasks.map(task => (
                  <TaskCard key={task.id} task={task} onEdit={openEditTask} onDelete={deleteTask}
                    onStatusChange={updateStatus} canDelete={canManage || task.createdById === user.id}/>
                ))}
                <button onClick={() => openNewTask(col.key)}
                  style={{ width: '100%', padding: '8px', border: '1.5px dashed #d1d5db', borderRadius: 9,
                    background: 'none', color: '#94a3b8', fontSize: 13, cursor: 'pointer', marginTop: 6,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  + Add task
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* List view */}
      {activeTab === 'list' && (
        <div style={{ background: '#fff', borderRadius: 16, border: '1.5px solid #e2e8f0', overflow: 'hidden' }}>
          {filteredTasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 24px', color: '#94a3b8' }}>No tasks in this view</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['Task', 'Assignee', 'Status', 'Priority', 'Due Date', ''].map(h => (
                    <th key={h} style={{ padding: '11px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((t, i) => {
                  const od = t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done';
                  return (
                    <tr key={t.id} style={{ borderTop: '1px solid #f1f5f9', background: od ? '#fff8f8' : i % 2 ? '#fafafa' : '#fff' }}>
                      <td style={{ padding: '13px 16px' }}>
                        <p style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>{t.title}</p>
                        {t.description && <p style={{ margin: '2px 0 0', fontSize: 12, color: '#94a3b8' }}>{t.description.slice(0, 60)}{t.description.length > 60 ? '…' : ''}</p>}
                      </td>
                      <td style={{ padding: '13px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                          {t.assignee ? <>
                            <Avatar name={t.assignee.name} size={26} bg="#eef2ff" color="#4f46e5"/>
                            <span style={{ fontSize: 13, color: '#475569' }}>{t.assignee.name.split(' ')[0]}</span>
                          </> : <span style={{ fontSize: 13, color: '#94a3b8' }}>Unassigned</span>}
                        </div>
                      </td>
                      <td style={{ padding: '13px 16px' }}><StatusBadge status={t.status}/></td>
                      <td style={{ padding: '13px 16px' }}><PriorityBadge priority={t.priority}/></td>
                      <td style={{ padding: '13px 16px' }}>
                        {t.dueDate && <span style={{ fontSize: 12, color: od ? '#dc2626' : '#94a3b8', fontWeight: od ? 600 : 400 }}>
                          {od ? '⚠ ' : ''}{t.dueDate}
                        </span>}
                      </td>
                      <td style={{ padding: '13px 16px' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Btn size="sm" variant="ghost" onClick={() => openEditTask(t)}>Edit</Btn>
                          {(canManage || t.createdById === user.id) && (
                            <Btn size="sm" variant="danger" onClick={() => deleteTask(t.id)}>Del</Btn>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Task Modal */}
      {showTaskModal && (
        <Modal title={editTask ? 'Edit Task' : 'New Task'} onClose={() => setShowTaskModal(false)}>
          <form onSubmit={saveTask}>
            <Input label="Title *" value={taskForm.title} onChange={setTF('title')}
              placeholder="What needs to be done?" error={taskErrors.title} autoFocus/>
            <Textarea label="Description" value={taskForm.description} onChange={setTF('description')}
              placeholder="Add details, links, or context…" rows={3}/>
            <Select label="Assignee" value={taskForm.assigneeId} onChange={setTF('assigneeId')}>
              <option value="">Unassigned</option>
              {users.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <Select label="Status" value={taskForm.status} onChange={setTF('status')}>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </Select>
              <Select label="Priority" value={taskForm.priority} onChange={setTF('priority')}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Select>
              <Input label="Due Date" type="date" value={taskForm.dueDate} onChange={setTF('dueDate')}/>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
              <Btn variant="secondary" onClick={() => setShowTaskModal(false)}>Cancel</Btn>
              <Btn type="submit" disabled={savingTask}>{savingTask ? 'Saving…' : editTask ? 'Save Changes' : 'Create Task'}</Btn>
            </div>
          </form>
        </Modal>
      )}

      {/* Edit Project Modal */}
      {showEditModal && (
        <Modal title="Edit Project" onClose={() => setShowEditModal(false)}>
          <form onSubmit={saveProject}>
            <Input label="Name" value={projForm.name} onChange={e => setProjForm(f => ({ ...f, name: e.target.value }))} autoFocus/>
            <Textarea label="Description" value={projForm.description} onChange={e => setProjForm(f => ({ ...f, description: e.target.value }))} rows={3}/>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Select label="Color" value={projForm.color} onChange={e => setProjForm(f => ({ ...f, color: e.target.value }))}>
                {Object.keys(COLOR_MAP).map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </Select>
              <Input label="Due Date" type="date" value={projForm.dueDate} onChange={e => setProjForm(f => ({ ...f, dueDate: e.target.value }))}/>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Btn variant="secondary" onClick={() => setShowEditModal(false)}>Cancel</Btn>
              <Btn type="submit">Save Changes</Btn>
            </div>
          </form>
        </Modal>
      )}

      {/* Members Modal */}
      {showMembersModal && (
        <Modal title="Team Members" onClose={() => setShowMembersModal(false)}>
          <div style={{ marginBottom: 20 }}>
            {users.map(m => (
              <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
                <Avatar name={m.name} size={38} bg="#eef2ff" color="#4f46e5"/>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#0f172a' }}>{m.name}</p>
                  <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>{m.email}</p>
                </div>
                <Badge bg={m.role === 'admin' ? '#ede9fe' : '#f1f5f9'} color={m.role === 'admin' ? '#5b21b6' : '#475569'}>
                  {m.role}
                </Badge>
                {canManage && m.id !== project.ownerId && m.id !== user.id && (
                  <Btn size="sm" variant="danger" onClick={() => removeMember(m.id)}>Remove</Btn>
                )}
              </div>
            ))}
          </div>
          {canManage && nonMembers.length > 0 && (
            <div>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#475569', marginBottom: 8 }}>Add a member</p>
              <div style={{ display: 'flex', gap: 8 }}>
                <select id="addMemberSelect" style={{ flex: 1, padding: '9px 12px', border: '1.5px solid #e2e8f0',
                  borderRadius: 8, fontSize: 14, background: '#fff', fontFamily: 'inherit' }}>
                  {nonMembers.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
                </select>
                <Btn onClick={() => {
                  const sel = document.getElementById('addMemberSelect').value;
                  if (sel) addMember(sel);
                }}>Add</Btn>
              </div>
            </div>
          )}
          {canManage && nonMembers.length === 0 && (
            <p style={{ fontSize: 13, color: '#94a3b8', textAlign: 'center', padding: '8px 0' }}>All users are already members</p>
          )}
        </Modal>
      )}
    </div>
  );
}

function TaskCard({ task, onEdit, onDelete, onStatusChange, canDelete }) {
  const od = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
  const PRIORITY_DOT = { low: '#16a34a', medium: '#d97706', high: '#dc2626' };

  return (
    <div style={{ background: '#fff', borderRadius: 11, padding: '14px 16px',
      border: `1.5px solid ${od ? '#fca5a5' : '#e2e8f0'}`, marginBottom: 10,
      boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#0f172a', lineHeight: 1.4, flex: 1 }}>{task.title}</p>
        <div style={{ display: 'flex', gap: 3, flexShrink: 0, marginLeft: 8 }}>
          <button onClick={() => onEdit(task)} title="Edit"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: 15, padding: '2px 4px' }}>✏</button>
          {canDelete && <button onClick={() => onDelete(task.id)} title="Delete"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: 18, padding: '2px 4px' }}>×</button>}
        </div>
      </div>

      {task.description && (
        <p style={{ margin: '0 0 10px', fontSize: 12, color: '#64748b', lineHeight: 1.4 }}>
          {task.description.slice(0, 80)}{task.description.length > 80 ? '…' : ''}
        </p>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {task.assignee ? (
            <>
              <Avatar name={task.assignee.name} size={22} bg="#eef2ff" color="#4f46e5"/>
              <span style={{ fontSize: 11, color: '#64748b' }}>{task.assignee.name.split(' ')[0]}</span>
            </>
          ) : <span style={{ fontSize: 11, color: '#94a3b8' }}>Unassigned</span>}
        </div>
        <select value={task.status} onChange={e => onStatusChange(task.id, e.target.value)}
          style={{ fontSize: 11, padding: '3px 7px', border: 'none', borderRadius: 12,
            background: task.status === 'done' ? '#dcfce7' : task.status === 'in_progress' ? '#ede9fe' : '#f1f5f9',
            color: task.status === 'done' ? '#166534' : task.status === 'in_progress' ? '#5b21b6' : '#475569',
            cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
        <span style={{ fontSize: 11, color: PRIORITY_DOT[task.priority], fontWeight: 600 }}>
          ● {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
        </span>
        {task.dueDate && (
          <span style={{ fontSize: 11, color: od ? '#dc2626' : '#94a3b8', fontWeight: od ? 600 : 400 }}>
            {od ? '⚠ ' : ''}{task.dueDate}
          </span>
        )}
      </div>
    </div>
  );
}
