import React, { useState, useEffect } from 'react';
import {
  addUserToProject,
  removeUserFromProject,
  getProjectUsers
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
  const actualProjectId = projectId || editProjectForm?.id;
  const [userManagementLoading, setUserManagementLoading] = useState(false);
  const [userError, setUserError] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [currentUsers, setCurrentUsers] = useState([]);

  // 🔥 FETCH PROJECT USERS (ONLY THIS API CALL)
  const fetchProjectUsers = async () => {
    if (!actualProjectId) return;
    
    try {
      setUserManagementLoading(true);
      const response = await getProjectUsers(actualProjectId);
      
      // Handle multiple response formats
      const users = response?.data?.users || response?.users || response?.data || [];
      setCurrentUsers(users);
      
      console.log('Fetched project users:', users);
    } catch (err) {
      console.error('Failed to fetch users:', err);
      setUserError(err.message);
    } finally {
      setUserManagementLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectUsers();
  }, [actualProjectId]);

  // ✅ ADD USER (NO getUsers, ONLY getProjectUsers)
  const handleAddUser = async () => {
    if (!actualProjectId || !selectedUserId) {
      console.error('Missing project ID or user ID');
      return;
    }

    try {
      setUserManagementLoading(true);
      
      // 1. Add user via API
      console.log(`Adding user ${selectedUserId} to project ${actualProjectId}`);
      await addUserToProject(actualProjectId, selectedUserId);

      // 2. Fetch UPDATED project users
      const updatedResponse = await getProjectUsers(actualProjectId);
      const updatedUsers = updatedResponse?.data?.users || updatedResponse?.users || [];
      
      // 3. Update UI
      setCurrentUsers(updatedUsers);
      setSelectedUserId('');
      
      console.log('User added successfully. Updated users:', updatedUsers);
    } catch (err) {
      console.error('Failed to add user:', err);
      setUserError(err.response?.data?.message || err.message);
    } finally {
      setUserManagementLoading(false);
    }
  };

  // ❌ DELETE USER
  const handleDeleteUser = async (userId) => {
    try {
      setUserManagementLoading(true);
      
      // 1. Remove user via API
      await removeUserFromProject(actualProjectId, userId);
      
      // 2. Fetch UPDATED project users
      const updatedResponse = await getProjectUsers(actualProjectId);
      const updatedUsers = updatedResponse?.data?.users || updatedResponse?.users || [];
      
      // 3. Update UI
      setCurrentUsers(updatedUsers);
      
      console.log('User removed successfully. Updated users:', updatedUsers);
    } catch (err) {
      console.error('Failed to remove user:', err);
      setUserError(err.message);
    } finally {
      setUserManagementLoading(false);
    }
  };

  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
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
                  value={formatDateForInput(editProjectForm.start_date)}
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
                  value={formatDateForInput(editProjectForm.end_date)}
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
                  disabled={userManagementLoading || loading}
                >
                  <option value="">Choose One ▼</option>
                  {/* Replace with your user selection logic */}
                  <option value="1">User 1 (ID: 1)</option>
                  <option value="2">User 2 (ID: 2)</option>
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
                  {currentUsers.length > 0 ? (
                    currentUsers.map(user => (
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

// 🎨 YOUR ORIGINAL STYLES (UNTOUCHED)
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