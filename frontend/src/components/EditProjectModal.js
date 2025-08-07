import React, { useState, useEffect } from 'react';
import {
  addUserToProject,
  removeUserFromProject,
  getUsers
} from '../services/projectApi';

const EditProjectModal = ({ 
  editProjectForm, 
  onInputChange, 
  onSubmit, 
  onClose, 
  loading, 
  error,
  projectId,
  refreshProjectData
}) => {
  const [userManagementLoading, setUserManagementLoading] = useState(false);
  const [userError, setUserError] = useState(null);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [role, setRole] = useState('member');

  useEffect(() => {
    const fetchAvailableUsers = async () => {
      try {
        setUserManagementLoading(true);
        const allUsers = await getUsers();
        const assignedUserIds = editProjectForm.users?.map(user => user.id) || [];
        const filteredUsers = allUsers.filter(user => !assignedUserIds.includes(user.id));
        setAvailableUsers(filteredUsers);
      } catch (err) {
        setUserError(err.message || 'Failed to fetch available users');
      } finally {
        setUserManagementLoading(false);
      }
    };

    if (projectId) {
      fetchAvailableUsers();
    }
  }, [projectId, editProjectForm.users]);

  const handleAddUser = async () => {
    if (!projectId || !selectedUserId) return;
    
    try {
      setUserManagementLoading(true);
      setUserError(null);
      
      await addUserToProject(projectId, [selectedUserId], role);
      
      // Reset the form after successful addition
      setSelectedUserId('');
      setRole('member');
      
      if (refreshProjectData) {
        await refreshProjectData();
      }
    } catch (err) {
      setUserError(err.response?.data?.message || err.message || 'Failed to add user to project');
    } finally {
      setUserManagementLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!projectId) return;
    
    try {
      setUserManagementLoading(true);
      setUserError(null);
      
      await removeUserFromProject(projectId, userId);
      
      if (refreshProjectData) {
        await refreshProjectData();
      }
    } catch (err) {
      setUserError(err.response?.data?.message || err.message || 'Failed to remove user from project');
    } finally {
      setUserManagementLoading(false);
    }
  };

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modal}>
        <h3 style={styles.modalTitle}>Edit Project</h3>
        <form onSubmit={onSubmit}>
          {/* Project Details Section */}
          <div style={styles.section}>
            <h4 style={styles.sectionTitle}>PROJECT DETAILS</h4>
            <input
              type="text"
              name="name"
              placeholder="Project Name"
              value={editProjectForm.name}
              onChange={onInputChange}
              style={styles.input}
              required
              disabled={loading}
            />
            <textarea
              name="description"
              placeholder="Description"
              value={editProjectForm.description}
              onChange={onInputChange}
              style={{ ...styles.input, minHeight: 60 }}
              required
              disabled={loading}
            />
            <div style={styles.dateRow}>
              <div style={styles.dateInputContainer}>
                <label style={styles.dateLabel}>Start Date</label>
                <input
                  type="date"
                  name="start_date"
                  value={editProjectForm.start_date}
                  onChange={onInputChange}
                  style={styles.input}
                  required
                  disabled={loading}
                />
              </div>
              <div style={styles.dateInputContainer}>
                <label style={styles.dateLabel}>End Date</label>
                <input
                  type="date"
                  name="end_date"
                  value={editProjectForm.end_date}
                  onChange={onInputChange}
                  style={styles.input}
                  required
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* User Management Section */}
          <div style={styles.section}>
            <h4 style={styles.sectionTitle}>TEAM MEMBERS</h4>
            
            {(userError || error) && (
              <div style={styles.error}>{userError || error}</div>
            )}
            
            {/* Add User Form */}
            <div style={styles.addUserSection}>
              <h5 style={styles.subSectionTitle}>ADD USER</h5>
              <div style={styles.addUserRow}>
                <select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  style={styles.userSelect}
                  disabled={userManagementLoading || loading || availableUsers.length === 0}
                >
                  <option value="">Choose One ▼</option>
                  {availableUsers.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddUser}
                  style={styles.addButton}
                  disabled={userManagementLoading || loading || !selectedUserId}
                >
                  Add
                </button>
              </div>
            </div>
            
            {/* Current Users Table */}
            <div style={styles.currentUsersSection}>
              <table style={styles.userTable}>
                <thead>
                  <tr>
                    <th style={styles.th}>ID</th>
                    <th style={styles.th}>Name</th>
                    <th style={styles.th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {editProjectForm.users?.length > 0 ? (
                    editProjectForm.users.map(user => (
                      <tr key={user.id}>
                        <td style={styles.td}>{user.id}</td>
                        <td style={styles.td}>{user.name}</td>
                        <td style={styles.td}>
                          <button 
                            type="button" 
                            onClick={() => handleDeleteUser(user.id)}
                            style={styles.deleteBtn}
                            disabled={userManagementLoading || loading}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" style={styles.noUsers}>No users assigned to this project</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div style={styles.modalButtons}>
            <button 
              type="button" 
              style={styles.cancelBtn} 
              onClick={onClose} 
              disabled={loading || userManagementLoading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              style={styles.submitBtn} 
              disabled={loading || userManagementLoading}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modal: {
    background: '#2D2540',
    padding: '30px',
    borderRadius: '12px',
    minWidth: '600px',
    maxWidth: '80%',
    color: '#fff',
    maxHeight: '90vh',
    overflowY: 'auto',
  },
  modalTitle: {
    marginTop: 0,
    marginBottom: '20px',
    fontSize: '20px',
    fontWeight: '600',
    color: '#fff',
  },
  section: {
    marginBottom: '25px',
    paddingTop: '15px',
  },
  sectionTitle: {
    marginTop: 0,
    marginBottom: '15px',
    fontSize: '16px',
    fontWeight: '500',
    color: '#B8B5C0',
    borderBottom: '1px solid #4B3B5C',
    paddingBottom: '8px',
  },
  subSectionTitle: {
    marginTop: 0,
    marginBottom: '15px',
    fontSize: '14px',
    fontWeight: '500',
    color: '#B8B5C0',
  },
  input: {
    width: '100%',
    padding: '12px',
    marginBottom: '15px',
    border: '1px solid #4B3B5C',
    borderRadius: '6px',
    background: '#1D1A27',
    color: '#fff',
    fontSize: '14px',
  },
  dateRow: {
    display: 'flex',
    gap: '15px',
    marginBottom: '15px',
  },
  dateInputContainer: {
    flex: 1,
  },
  dateLabel: {
    display: 'block',
    marginBottom: '5px',
    fontSize: '14px',
    color: '#B8B5C0',
  },
  addUserSection: {
    marginBottom: '25px',
  },
  addUserRow: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
    marginBottom: '15px',
  },
  userSelect: {
    flex: 1,
    padding: '10px',
    border: '1px solid #4B3B5C',
    borderRadius: '6px',
    background: '#1D1A27',
    color: '#fff',
    fontSize: '14px',
  },
  addButton: {
    background: '#5E4B7A',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontSize: '14px',
    ':hover': {
      background: '#6d5a87',
    },
    ':disabled': {
      background: '#4B3B5C',
      cursor: 'not-allowed',
    },
  },
  currentUsersSection: {
    marginTop: '20px',
  },
  userTable: {
    width: '100%',
    borderCollapse: 'collapse',
    marginBottom: '15px',
  },
  th: {
    textAlign: 'left',
    padding: '12px 8px',
    borderBottom: '1px solid #4B3B5C',
    fontWeight: '500',
    color: '#B8B5C0',
  },
  td: {
    padding: '12px 8px',
    borderBottom: '1px solid #4B3B5C',
    verticalAlign: 'middle',
  },
  deleteBtn: {
    background: 'none',
    border: '1px solid #ff6b6b',
    color: '#ff6b6b',
    borderRadius: '4px',
    padding: '5px 10px',
    cursor: 'pointer',
    fontSize: '13px',
    transition: 'all 0.2s',
    ':hover': {
      background: 'rgba(255, 107, 107, 0.1)',
    },
  },
  noUsers: {
    color: '#aaa',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: '15px',
  },
  modalButtons: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'flex-end',
    marginTop: '20px',
  },
  submitBtn: {
    background: '#5E4B7A',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontSize: '14px',
    minWidth: '120px',
    ':hover': {
      background: '#6d5a87',
    },
    ':disabled': {
      background: '#4B3B5C',
      cursor: 'not-allowed',
    },
  },
  cancelBtn: {
    background: 'transparent',
    color: '#B8B5C0',
    border: '1px solid #4B3B5C',
    borderRadius: '6px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontSize: '14px',
    minWidth: '120px',
    ':hover': {
      background: 'rgba(75, 59, 92, 0.3)',
    },
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
  },
  error: {
    color: '#ff6b6b',
    margin: '15px 0',
    padding: '10px',
    background: 'rgba(255, 107, 107, 0.1)',
    borderRadius: '6px',
    textAlign: 'center',
  },
};

export default EditProjectModal;