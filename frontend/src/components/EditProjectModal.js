import React from 'react';

const EditProjectModal = ({ 
  editProjectForm, 
  onInputChange, 
  onSubmit, 
  onClose, 
  loading, 
  error,
  users = [], // Array of available users
  onAddUser, // Function to handle adding a user
  onDeleteUser, // Function to handle deleting a user
  selectedUser, // Currently selected user in dropdown
  onUserSelect // Function to handle user selection
}) => {
  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modal}>
        <h3 style={styles.modalTitle}>Edit Project</h3>
        <form onSubmit={onSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Project Name"
            value={editProjectForm.name}
            onChange={onInputChange}
            style={styles.input}
            required
          />
          <textarea
            name="description"
            placeholder="Description"
            value={editProjectForm.description}
            onChange={onInputChange}
            style={{ ...styles.input, minHeight: 60 }}
            required
          />
          <input
            type="date"
            name="start_date"
            placeholder="Start Date"
            value={editProjectForm.start_date}
            onChange={onInputChange}
            style={styles.input}
            required
          />
          <input
            type="date"
            name="end_date"
            placeholder="End Date"
            value={editProjectForm.end_date}
            onChange={onInputChange}
            style={styles.input}
            required
          />

          {/* User Management Section */}
          <div style={styles.section}>
            <h4 style={styles.sectionTitle}>ADD USER</h4>
            <div style={styles.userManagement}>
              <select 
                value={selectedUser || ''} 
                onChange={onUserSelect}
                style={styles.select}
              >
                <option value="">Choose One ▼</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
              
              <div style={styles.userList}>
                {editProjectForm.users && editProjectForm.users.length > 0 ? (
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>id</th>
                        <th style={styles.th}>Name</th>
                        <th style={styles.th}>Delete</th>
                      </tr>
                    </thead>
                    <tbody>
                      {editProjectForm.users.map(user => (
                        <tr key={user.id}>
                          <td style={styles.td}>{user.id}</td>
                          <td style={styles.td}>{user.name}</td>
                          <td style={styles.td}>
                            <button 
                              type="button" 
                              onClick={() => onDeleteUser(user.id)}
                              style={styles.deleteBtn}
                            >
                              🗑️
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p style={styles.noUsers}>No users added to this project</p>
                )}
              </div>
            </div>
          </div>

          {error && <div style={styles.error}>{error}</div>}
          <div style={styles.modalButtons}>
            <button type="submit" style={styles.submitBtn} disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>
              Cancel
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
    minWidth: '400px',
    color: '#fff',
    maxHeight: '80vh',
    overflowY: 'auto',
  },
  modalTitle: {
    marginTop: 0,
    marginBottom: '20px',
    fontSize: '20px',
    fontWeight: '600',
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
  select: {
    width: '100%',
    padding: '12px',
    marginBottom: '15px',
    border: '1px solid #4B3B5C',
    borderRadius: '6px',
    background: '#1D1A27',
    color: '#fff',
    fontSize: '14px',
    appearance: 'none',
  },
  section: {
    marginBottom: '20px',
    borderTop: '1px solid #4B3B5C',
    paddingTop: '20px',
  },
  sectionTitle: {
    marginTop: 0,
    marginBottom: '15px',
    fontSize: '16px',
    fontWeight: '500',
  },
  userManagement: {
    marginBottom: '20px',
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
    padding: '8px',
    borderBottom: '1px solid #4B3B5C',
    fontWeight: '500',
  },
  td: {
    padding: '8px',
    borderBottom: '1px solid #4B3B5C',
  },
  deleteBtn: {
    background: 'none',
    border: 'none',
    color: '#ff6b6b',
    cursor: 'pointer',
    fontSize: '16px',
    padding: 0,
  },
  noUsers: {
    color: '#aaa',
    fontStyle: 'italic',
    textAlign: 'center',
    margin: '10px 0',
  },
  modalButtons: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'flex-end',
  },
  submitBtn: {
    background: '#5E4B7A',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  cancelBtn: {
    background: '#4B3B5C',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  error: {
    color: '#ff6b6b',
    marginBottom: '10px',
    fontSize: '14px',
    textAlign: 'center',
  },
};

export default EditProjectModal;