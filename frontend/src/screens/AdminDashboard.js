import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { logoutUser, addUser, getAllUsers, deleteUser } from '../services/authApi';
import { getProjects, addProject, updateProject, deleteProject } from '../services/projectApi';

const AdminDashboard = ({ onLogout }) => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activeMenu, setActiveMenu] = useState('user');
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    surname: '',
    email: '',
    password: '',
    is_admin: false
  });

  const [showProjectModal, setShowProjectModal] = useState(false);
  const [projectForm, setProjectForm] = useState({
    name: '',
    description: '',
    start_date: '',
    end_date: '',
    user_ids: []
  });
  const [projectLoading, setProjectLoading] = useState(false);
  const [projectError, setProjectError] = useState('');
  const [editProjectModal, setEditProjectModal] = useState(false);
  const [editProjectForm, setEditProjectForm] = useState({
    id: '',
    name: '',
    description: '',
    start_date: '',
    end_date: '',
    user_ids: []
  });
  const [editProjectLoading, setEditProjectLoading] = useState(false);
  const [editProjectError, setEditProjectError] = useState('');
  const [deleteProjectModal, setDeleteProjectModal] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [deleteUserModal, setDeleteUserModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getAllUsers();
      if (response.success) {
        setUsers(response.data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchProjects = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      setLoading(true);
      const response = await getProjects();
      if (response.success) {
        setProjects(response.data);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    if (activeMenu === 'project') {
      fetchProjects();
    }
  }, [activeMenu, fetchProjects]);

  const handleLogout = async () => {
    try {
      await logoutUser();
      if (onLogout) {
        onLogout();
      }
      navigate('/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const response = await addUser(formData);
      if (response.success) {
        setShowAddModal(false);
        setFormData({ name: '', surname: '', email: '', password: '', is_admin: false });
        alert('User added successfully!');
        fetchUsers();
      }
    } catch (error) {
      console.error('Error adding user:', error);
      alert('Error adding user. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const openAddModal = () => {
    setFormData({ name: '', surname: '', email: '', password: '', is_admin: false });
    setShowAddModal(true);
  };

  const openProjectModal = () => {
    setProjectForm({ name: '', description: '', start_date: '', end_date: '', user_ids: [] });
    setProjectError('');
    setShowProjectModal(true);
  };

  const handleProjectInputChange = (e) => {
    const { name, value, multiple, options } = e.target;
    if (multiple) {
      const selected = Array.from(options)
        .filter(o => o.selected)
        .map(o => Number(o.value));
      setProjectForm(prev => ({ ...prev, [name]: selected }));
    } else {
      setProjectForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    setProjectError('');
    setProjectLoading(true);
    try {
      const response = await addProject({
        ...projectForm,
        user_ids: projectForm.user_ids
      });
      if (response.success) {
        setShowProjectModal(false);
        setProjectForm({ name: '', description: '', start_date: '', end_date: '', user_ids: [] });
        fetchProjects();
      } else {
        setProjectError(response.message || 'Failed to add project.');
      }
    } catch (error) {
      setProjectError('Error adding project.');
    } finally {
      setProjectLoading(false);
    }
  };

  const openEditProjectModal = (project) => {
    setEditProjectForm({
      id: project.id,
      name: project.name,
      description: project.description,
      start_date: project.start_date ? project.start_date.slice(0, 10) : '',
      end_date: project.end_date ? project.end_date.slice(0, 10) : '',
      user_ids: project.user_ids || (project.users ? project.users.map(u => u.id) : [])
    });
    setEditProjectError('');
    setEditProjectModal(true);
  };

  const handleEditProjectInputChange = (e) => {
    const { name, value } = e.target;
    setEditProjectForm(prev => ({ ...prev, [name]: value }));
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    setEditProjectError('');
    setEditProjectLoading(true);
    try {
      const { id, ...data } = editProjectForm;
      const response = await updateProject(id, data);
      if (response.success) {
        setEditProjectModal(false);
        setEditProjectForm({ id: '', name: '', description: '', start_date: '', end_date: '', user_ids: [] });
        fetchProjects();
      } else {
        setEditProjectError(response.message || 'Failed to update project.');
      }
    } catch (error) {
      setEditProjectError('Error updating project.');
    } finally {
      setEditProjectLoading(false);
    }
  };

  const openDeleteProjectModal = (projectId) => {
    setProjectToDelete(projectId);
    setDeleteProjectModal(true);
  };

  const handleDeleteProjectClick = (projectId) => {
    const confirmDelete = window.confirm(
      'Warning: Deleting this project will also delete all associated tasks. Are you sure you want to continue?'
    );
    
    if (confirmDelete) {
      handleDeleteProject();
    }
  };

  const handleDeleteProject = async () => {
    if (!projectToDelete) return;
    
    try {
      setLoading(true);
      console.log('Deleting project:', projectToDelete);
    
      const response = await deleteProject(projectToDelete);
    
      if (response.success) {
        setDeleteProjectModal(false);
        setProjectToDelete(null);
        await fetchProjects();
      } else {
        alert(response.message || 'Failed to delete project.');
      }
    } catch (error) {
      console.error('Delete project error:', error);
      alert('Error deleting project. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogoutClick = () => {
    setShowLogoutConfirm(true);
  };

  const handleLogoutConfirm = async () => {
    setShowLogoutConfirm(false);
    await handleLogout();
  };

  const handleLogoutCancel = () => {
    setShowLogoutConfirm(false);
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    try {
      setLoading(true);
      const response = await deleteUser(userToDelete);
      if (response.sucess || response.success) {
        fetchUsers();
      } else {
        alert(response.message || 'Failed to delete user.');
      }
    } catch (error) {
      alert('Error deleting user.');
    } finally {
      setLoading(false);
      setDeleteUserModal(false);
      setUserToDelete(null);
    }
  };

  const openDeleteUserModal = (userId) => {
    setUserToDelete(userId);
    setDeleteUserModal(true);
  };

  return (
    <div style={styles.container}>
      <aside style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <div style={styles.welcome}>Welcome admin</div>
        </div>
        <nav style={styles.nav}>
          <button
            style={{ ...styles.navBtn, ...(activeMenu === 'user' ? styles.activeNavBtn : {}) }}
            onClick={() => setActiveMenu('user')}
          >
            <span style={styles.icon}>&#128101;</span>
            <span>USERLIST<br />MANAGEMENT</span>
          </button>
          <button
            style={{ ...styles.navBtn, ...(activeMenu === 'project' ? styles.activeNavBtn : {}) }}
            onClick={() => setActiveMenu('project')}
          >
            <span style={styles.icon}>&#128451;</span>
            <span>PROJECT<br />MANAGEMENT</span>
          </button>
        </nav>
      </aside>
      <main style={styles.main}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', height: 40 }}>
          <span
            style={{ cursor: 'pointer', fontSize: 28, marginRight: 16 }}
            title="Logout"
            onClick={handleLogoutClick}
          >
            &#x21b5;
          </span>
        </div>
        {showLogoutConfirm && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div style={{ background: '#fff', padding: 32, borderRadius: 12, minWidth: 340, minHeight: 120, textAlign: 'center', boxShadow: '0 2px 16px rgba(0,0,0,0.15)' }}>
              <div style={{ marginBottom: 28, color: '#222', fontSize: 20, fontWeight: 500 }}>
                Are you sure you want to log out?
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
                <button onClick={handleLogoutConfirm} style={{ padding: '6px 18px', fontSize: 16 }}>Yes</button>
                <button onClick={handleLogoutCancel} style={{ padding: '6px 18px', fontSize: 16 }}>No</button>
              </div>
            </div>
          </div>
        )}
        <div style={styles.headerRow}>
          <h2 style={styles.pageTitle}>{activeMenu === 'user' ? 'User List Management' : 'Project Management'}</h2>
          {activeMenu === 'user' && (
            <button style={styles.addUserBtn} onClick={openAddModal}>
              Add New User +
            </button>
          )}
        </div>
        {activeMenu === 'user' ? (
          <div>
            {loading && <div style={styles.loading}>Loading users...</div>}
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Surname</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>isAdmin</th>
                  <th style={styles.th}>Created</th>
                  <th style={styles.th}>Edit</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, idx) => (
                  <tr key={user.id || idx} style={styles.tr}>
                    <td style={styles.td}>{user.name}</td>
                    <td style={styles.td}>{user.surname}</td>
                    <td style={styles.td}>{user.email}</td>
                    <td style={styles.td}>{String(user.is_admin)}</td>
                    <td style={styles.td}>
                      {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                    </td>
                    <td style={styles.td}>
                      <span style={styles.editIcon} title="Edit">&#9998;</span>
                      <span
                        style={styles.deleteIcon}
                        title="Delete"
                        onClick={() => openDeleteUserModal(user.id)}
                      >
                        &#128465;
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && !loading && (
              <div style={styles.noUsers}>No users found. Add your first user!</div>
            )}
          </div>
        ) : (
          <div>
            {loading && <div style={styles.loading}>Loading projects...</div>}
            <div style={styles.projectHeaderRow}>
              <h2 style={styles.pageTitle}>Projects List</h2>
              <button style={styles.createProjectBtn} onClick={openProjectModal}>Create Project +</button>
            </div>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Description</th>
                  <th style={styles.th}>Start Date</th>
                  <th style={styles.th}>End Date</th>
                  <th style={styles.th}>Users</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project, idx) => (
                  <tr key={project.id || idx} style={styles.tr}>
                    <td style={styles.td}>{project.name}</td>
                    <td style={styles.td}>{project.description}</td>
                    <td style={styles.td}>{project.start_date ? new Date(project.start_date).toLocaleDateString() : 'N/A'}</td>
                    <td style={styles.td}>{project.end_date ? new Date(project.end_date).toLocaleDateString() : 'N/A'}</td>
                    <td style={styles.td}>
                      {(project.users || []).map(user => user.name).join(', ')}
                    </td>
                    <td style={styles.td}>
                      <button style={styles.actionBtn} onClick={() => openEditProjectModal(project)}>Edit</button>
                      <button style={{ ...styles.actionBtn, background: '#ff4d4f' }} onClick={() => openDeleteProjectModal(project.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {projects.length === 0 && !loading && (
              <div style={styles.noUsers}>No projects found. Create your first project!</div>
            )}
          </div>
        )}
      </main>

      {showAddModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>Add New User</h3>
            <form onSubmit={handleAddUser}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Name</label>
                <input
                  style={styles.input}
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Surname</label>
                <input
                  style={styles.input}
                  type="text"
                  name="surname"
                  value={formData.surname}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Email</label>
                <input
                  style={styles.input}
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Password</label>
                <input
                  style={styles.input}
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    name="is_admin"
                    checked={formData.is_admin}
                    onChange={handleInputChange}
                  />
                  Is Admin
                </label>
              </div>
              <div style={styles.modalActions}>
                <button type="button" style={styles.cancelBtn} onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" style={styles.submitBtn} disabled={loading}>
                  {loading ? 'Adding...' : 'Add User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showProjectModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>Create Project</h3>
            <form onSubmit={handleAddProject}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Project Name</label>
                <input
                  style={styles.input}
                  type="text"
                  name="name"
                  value={projectForm.name}
                  onChange={handleProjectInputChange}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Description</label>
                <textarea
                  style={{ ...styles.input, minHeight: 80 }}
                  name="description"
                  value={projectForm.description}
                  onChange={handleProjectInputChange}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Start Date</label>
                <input
                  style={styles.input}
                  type="date"
                  name="start_date"
                  value={projectForm.start_date}
                  onChange={handleProjectInputChange}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>End Date</label>
                <input
                  style={styles.input}
                  type="date"
                  name="end_date"
                  value={projectForm.end_date}
                  onChange={handleProjectInputChange}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Assign Users</label>
                <select
                  style={{ ...styles.input, height: 120 }}
                  name="user_ids"
                  multiple
                  value={projectForm.user_ids}
                  onChange={handleProjectInputChange}
                >
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.name} {user.surname}
                    </option>
                  ))}
                </select>
              </div>
              {projectError && <div style={styles.errorText}>{projectError}</div>}
              <div style={styles.modalActions}>
                <button type="button" style={styles.cancelBtn} onClick={() => setShowProjectModal(false)}>
                  Cancel
                </button>
                <button type="submit" style={styles.submitBtn} disabled={projectLoading}>
                  {projectLoading ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editProjectModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>Edit Project</h3>
            <form onSubmit={handleUpdateProject}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Project Name</label>
                <input
                  style={styles.input}
                  type="text"
                  name="name"
                  value={editProjectForm.name}
                  onChange={handleEditProjectInputChange}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Description</label>
                <textarea
                  style={{ ...styles.input, minHeight: 80 }}
                  name="description"
                  value={editProjectForm.description}
                  onChange={handleEditProjectInputChange}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Start Date</label>
                <input
                  style={styles.input}
                  type="date"
                  name="start_date"
                  value={editProjectForm.start_date}
                  onChange={handleEditProjectInputChange}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>End Date</label>
                <input
                  style={styles.input}
                  type="date"
                  name="end_date"
                  value={editProjectForm.end_date}
                  onChange={handleEditProjectInputChange}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Assign Users</label>
                <select
                  style={{ ...styles.input, height: 120 }}
                  name="user_ids"
                  multiple
                  value={editProjectForm.user_ids}
                  onChange={(e) => {
                    const selected = Array.from(e.target.options)
                      .filter(o => o.selected)
                      .map(o => Number(o.value));
                    setEditProjectForm(prev => ({ ...prev, user_ids: selected }));
                  }}
                >
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.name} {user.surname}
                    </option>
                  ))}
                </select>
              </div>
              {editProjectError && <div style={styles.errorText}>{editProjectError}</div>}
              <div style={styles.modalActions}>
                <button type="button" style={styles.cancelBtn} onClick={() => setEditProjectModal(false)}>
                  Cancel
                </button>
                <button type="submit" style={styles.submitBtn} disabled={editProjectLoading}>
                  {editProjectLoading ? 'Updating...' : 'Update Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteProjectModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>Confirm Deletion</h3>
            <p style={styles.confirmText}>
              This will permanently remove the project and all associated tasks. Are you sure you want to continue?
            </p>
            <div style={styles.modalActions}>
              <button type="button" style={styles.cancelBtn} onClick={() => setDeleteProjectModal(false)}>
                Cancel
              </button>
              <button type="button" style={{ ...styles.submitBtn, background: '#ff4d4f' }} onClick={handleDeleteProject}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteUserModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>Confirm User Deletion</h3>
            <p style={styles.confirmText}>
              Deleting this user will remove their access and associated tasks. Continue?
            </p>
            <div style={styles.modalActions}>
              <button type="button" style={styles.cancelBtn} onClick={() => setDeleteUserModal(false)}>
                Cancel
              </button>
              <button type="button" style={{ ...styles.submitBtn, background: '#ff4d4f' }} onClick={handleDeleteUser}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    minHeight: '100vh',
    background: '#f4f6f8',
    color: '#333'
  },
  sidebar: {
    width: 260,
    background: '#212a3e',
    color: '#fff',
    display: 'flex',
    flexDirection: 'column',
    padding: 24,
    gap: 24
  },
  sidebarHeader: {
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    paddingBottom: 16
  },
  welcome: {
    fontSize: 22,
    fontWeight: 600,
    letterSpacing: 1
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16
  },
  navBtn: {
    background: 'transparent',
    border: '1px solid rgba(255,255,255,0.2)',
    color: '#fff',
    padding: '16px 18px',
    borderRadius: 12,
    textAlign: 'left',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: 16,
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  activeNavBtn: {
    background: '#394867',
    borderColor: '#57607d'
  },
  icon: {
    fontSize: 28
  },
  main: {
    flex: 1,
    padding: 32,
    background: '#f4f6f8'
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24
  },
  pageTitle: {
    margin: 0,
    fontSize: 24,
    color: '#1f2a44'
  },
  addUserBtn: {
    background: '#394867',
    color: '#fff',
    border: 'none',
    padding: '10px 20px',
    borderRadius: 10,
    cursor: 'pointer',
    fontSize: 16
  },
  loading: {
    margin: '20px 0',
    textAlign: 'center'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    background: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    boxShadow: '0 2px 12px rgba(0,0,0,0.1)'
  },
  th: {
    textAlign: 'left',
    padding: '14px 16px',
    background: '#e6ebf2',
    color: '#1f2a44',
    fontWeight: 600
  },
  tr: {
    borderBottom: '1px solid #eef0f4'
  },
  td: {
    padding: '14px 16px',
    color: '#444',
    fontSize: 15
  },
  editIcon: {
    marginRight: 12,
    cursor: 'pointer',
    color: '#394867'
  },
  deleteIcon: {
    cursor: 'pointer',
    color: '#ff4d4f'
  },
  noUsers: {
    textAlign: 'center',
    marginTop: 20,
    color: '#888'
  },
  projectHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  createProjectBtn: {
    background: '#394867',
    color: '#fff',
    border: 'none',
    padding: '10px 20px',
    borderRadius: 10,
    cursor: 'pointer',
    fontSize: 16
  },
  actionBtn: {
    background: '#394867',
    color: '#fff',
    border: 'none',
    padding: '8px 14px',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: 14,
    marginRight: 10
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    background: 'rgba(0,0,0,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000
  },
  modal: {
    background: '#fff',
    borderRadius: 12,
    padding: 28,
    width: '90%',
    maxWidth: 480,
    boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
  },
  modalTitle: {
    marginTop: 0,
    marginBottom: 20,
    color: '#1f2a44'
  },
  formGroup: {
    marginBottom: 16,
    display: 'flex',
    flexDirection: 'column'
  },
  label: {
    marginBottom: 8,
    color: '#394867',
    fontWeight: 500
  },
  input: {
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #d0d6e2',
    fontSize: 15,
    outline: 'none'
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    color: '#394867'
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 20
  },
  cancelBtn: {
    background: '#f5f5f5',
    border: '1px solid #d0d6e2',
    color: '#394867',
    padding: '8px 16px',
    borderRadius: 8,
    cursor: 'pointer'
  },
  submitBtn: {
    background: '#394867',
    color: '#fff',
    border: 'none',
    padding: '8px 16px',
    borderRadius: 8,
    cursor: 'pointer'
  },
  errorText: {
    color: '#ff4d4f',
    marginBottom: 12
  },
  confirmText: {
    color: '#394867',
    fontSize: 15,
    lineHeight: 1.5
  }
};

export default AdminDashboard;
