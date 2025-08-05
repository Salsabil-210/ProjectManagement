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
  projectId
}) => {
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [userManagementLoading, setUserManagementLoading] = useState(false);
  const [userError, setUserError] = useState(null);

  // Load all available users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const users = await getUsers();
        setAllUsers(users);
      } catch (err) {
        console.error('Failed to fetch users:', err);
      }
    };
    
    fetchUsers();
  }, []);

  // Filter out users already in the project
  const availableUsers = allUsers.filter(user => 
    !editProjectForm.users?.some(projectUser => projectUser.id === user.id)
  );

  const handleAddUser = async () => {
    if (!selectedUser || !projectId) return;
    
    try {
      setUserManagementLoading(true);
      setUserError(null);
      
      // Call API to add user
      await addUserToProject(projectId, selectedUser);
      
      // Refresh the user list by calling parent component's data refresh
      // This assumes parent will refetch project data after this action
      setSelectedUser('');
    } catch (err) {
      setUserError(err.message || 'Failed to add user to project');
    } finally {
      setUserManagementLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!projectId) return;
    
    try {
      setUserManagementLoading(true);
      setUserError(null);
      
      // Call API to remove user
      await removeUserFromProject(projectId, userId);
      
      // Refresh the user list by calling parent component's data refresh
    } catch (err) {
      setUserError(err.message || 'Failed to remove user from project');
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
            
            <div style={styles.userManagement}>
              {availableUsers.length > 0 ? (
                <div style={styles.addUserContainer}>
                  <select 
                    value={selectedUser || ''} 
                    onChange={(e) => setSelectedUser(e.target.value)}
                    style={styles.select}
                    disabled={userManagementLoading || loading}
                  >
                    <option value="">Select a user to add...</option>
                    {availableUsers.map(user => (
                      <option key={user.id} value={user.id}>
                        {user.name} ({user.email || user.role})
                      </option>
                    ))}
                  </select>
                  <button 
                    type="button" 
                    onClick={handleAddUser}
                    style={styles.addButton}
                    disabled={!selectedUser || userManagementLoading || loading}
                  >
                    {userManagementLoading ? 'Adding...' : 'Add User'}
                  </button>
                </div>
              ) : (
                <p style={styles.infoText}>All available users are already in this project</p>
              )}
              
              <div style={styles.userList}>
                {editProjectForm.users?.length > 0 ? (
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>Name</th>
                        <th style={styles.th}>Email</th>
                        <th style={styles.th}>Role</th>
                        <th style={styles.th}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {editProjectForm.users.map(user => (
                        <tr key={user.id}>
                          <td style={styles.td}>{user.name}</td>
                          <td style={styles.td}>{user.email || '-'}</td>
                          <td style={styles.td}>{user.role || '-'}</td>
                          <td style={styles.td}>
                            <button 
                              type="button" 
                              onClick={() => handleDeleteUser(user.id)}
                              style={styles.deleteBtn}
                              title="Remove user from project"
                              disabled={userManagementLoading || loading}
                            >
                              {userManagementLoading ? 'Removing...' : 'Remove'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p style={styles.noUsers}>No users assigned to this project</p>
                )}
              </div>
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
  select: {
    width: '100%',
    padding: '12px',
    border: '1px solid #4B3B5C',
    borderRadius: '6px',
    background: '#1D1A27',
    color: '#fff',
    fontSize: '14px',
    marginBottom: '15px',
  },
  addUserContainer: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
  },
  addButton: {
    background: '#5E4B7A',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '0 20px',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    flexShrink: 0,
  },
  userList: {
    marginTop: '10px',
  },
  table: {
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
    margin: '20px 0',
    padding: '15px',
    background: 'rgba(75, 59, 92, 0.3)',
    borderRadius: '6px',
  },
  infoText: {
    color: '#B8B5C0',
    margin: '10px 0',
    fontSize: '14px',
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