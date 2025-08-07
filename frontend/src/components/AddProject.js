import React, { useState, useEffect } from 'react';

const AddProject = ({
  showProjectModal,
  setShowProjectModal,
  projectForm,
  handleProjectInputChange, // This function needs to handle multi-select
  handleAddProject,
  projectLoading,
  projectError,
  users // Array of user objects, e.g., [{ id: 'user1', name: 'John Doe' }]
}) => {
  const [selectedUsers, setSelectedUsers] = useState([]); // Array of user IDs
  // Removed searchTerm state

  // Effect to synchronize selectedUsers with projectForm.user_ids
  // when the modal opens or projectForm.user_ids changes externally
  useEffect(() => {
    if (showProjectModal) {
      setSelectedUsers(projectForm.user_ids || []);
      // Removed setSearchTerm('')
    } else {
      // Reset states when the modal is closed
      setSelectedUsers([]);
      // Removed setSearchTerm('')
    }
  }, [showProjectModal, projectForm.user_ids]);

  // This function now directly updates the local selectedUsers state
  // AND triggers handleProjectInputChange to update the parent's projectForm.user_ids
  const handleUserSelection = (userId) => {
    let newSelectedUsers;
    if (selectedUsers.includes(userId)) {
      newSelectedUsers = selectedUsers.filter(id => id !== userId);
    } else {
      newSelectedUsers = [...selectedUsers, userId];
    }
    setSelectedUsers(newSelectedUsers);

    // Update the parent's projectForm.user_ids
    handleProjectInputChange({
      target: {
        name: 'user_ids',
        value: newSelectedUsers,
        type: 'select-multiple' // Mimic the type for the parent handler
      }
    });
  };

  // Filtered users now only excludes already selected users
  const filteredUsers = users.filter(user =>
    !selectedUsers.includes(user.id) // Only show users not already selected
  );

  // The handleSubmit can now be simpler as projectForm.user_ids is kept in sync
  const handleSubmit = (e) => {
    e.preventDefault();
    handleAddProject(e); // handleAddProject will read the updated projectForm.user_ids from parent state
  };

  return (
    showProjectModal && (
      <div style={styles.modalOverlay}>
        <div style={styles.modal}>
          <h3 style={styles.modalTitle}>Create Project</h3> {/* Changed from Add Project to Create Project for consistency */}
          <form onSubmit={handleSubmit}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Project Name:</label>
              <input
                type="text"
                name="name"
                placeholder="Enter project name"
                value={projectForm.name}
                onChange={handleProjectInputChange}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Description:</label>
              <textarea
                name="description"
                placeholder="Enter description"
                value={projectForm.description}
                onChange={handleProjectInputChange}
                style={{ ...styles.input, ...styles.textarea }}
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Start Date:</label>
              <input
                type="date"
                name="start_date"
                value={projectForm.start_date}
                onChange={handleProjectInputChange}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>End Date:</label>
              <input
                type="date"
                name="end_date"
                value={projectForm.end_date}
                onChange={handleProjectInputChange}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.userSelectionContainer}>
              <label style={styles.label}>Assign Team Members:</label>
              {/* Removed searchContainer and searchInput */}

              <div style={styles.assignedUsersSection}>
                <div style={styles.sectionHeader}>Assigned Users:</div>
                {selectedUsers.length > 0 ? (
                  <div style={styles.assignedUsersList}>
                    {users
                      .filter(user => selectedUsers.includes(user.id))
                      .map(user => (
                        <div key={user.id} style={styles.assignedUserItem}>
                          <span style={styles.userId}>{user.id}</span>
                          <span style={styles.userName}>{user.name}</span>
                          <button
                            type="button"
                            style={styles.removeButton}
                            onClick={() => handleUserSelection(user.id)}
                          >
                            ×
                          </button>
                        </div>
                      ))
                    }
                  </div>
                ) : (
                  <div style={styles.noUsers}>No users assigned</div>
                )}
              </div>

              <div style={styles.availableUsersSection}>
                <div style={styles.sectionHeader}>Available Users:</div>
                <div style={styles.userList}>
                  {filteredUsers.length > 0 ? (
                    filteredUsers
                      .map(user => (
                        <div
                          key={user.id}
                          style={styles.userItem}
                          onClick={() => handleUserSelection(user.id)}
                        >
                          <span style={styles.userId}>{user.id}</span>
                          <span style={styles.userName}>{user.name}</span>
                          <span style={styles.addButton}>+</span>
                        </div>
                      ))
                  ) : (
                    <div style={styles.noUsers}>No available users found</div>
                  )}
                </div>
              </div>
            </div>

            {projectError && <div style={styles.error}>{projectError}</div>}

            <div style={styles.buttonGroup}>
              <button type="submit" style={styles.primaryButton} disabled={projectLoading}>
                {projectLoading ? 'Adding...' : 'Add Project'}
              </button>
              <button
                type="button"
                style={styles.secondaryButton}
                onClick={() => {
                  setShowProjectModal(false);
                  // Reset states on cancel
                  setSelectedUsers([]);
                  // Removed setSearchTerm('')
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  );
};

const styles = {
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.7)', // Keep original overlay color
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modal: {
    background: '#2D2540', // Keep original modal background
    borderRadius: '12px', // Keep original border radius
    width: '500px',
    maxHeight: '80vh',
    overflowY: 'auto',
    padding: '30px', // Keep original padding
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.3)', // Adjust shadow for darker theme
    color: '#fff', // Keep original text color
  },
  modalTitle: {
    fontSize: '20px',
    fontWeight: '600', // Keep original font weight
    marginBottom: '20px',
    color: '#fff', // Keep original text color
  },
  formGroup: {
    marginBottom: '15px',
  },
  label: {
    display: 'block',
    marginBottom: '5px',
    fontWeight: '500',
    color: '#ccc', // Lighter color for labels
  },
  input: {
    width: '100%',
    padding: '12px', // Keep original padding
    border: '1px solid #4B3B5C', // Keep original border color
    borderRadius: '6px', // Keep original border radius
    background: '#1D1A27', // Keep original input background
    color: '#fff', // Keep original input text color
    fontSize: '14px',
  },
  textarea: {
    minHeight: '80px',
    resize: 'vertical',
  },
  userSelectionContainer: {
    marginTop: '20px',
    borderTop: '1px solid #4B3B5C', // Use existing border color
    paddingTop: '15px',
  },
  searchContainer: { // This style is no longer used but kept for completeness
    marginBottom: '15px',
  },
  searchInput: { // This style is no longer used but kept for completeness
    width: '100%',
    padding: '12px',
    border: '1px solid #4B3B5C',
    borderRadius: '6px',
    background: '#1D1A27',
    color: '#fff',
    fontSize: '14px',
  },
  sectionHeader: {
    fontWeight: '600', // Make it bold
    marginBottom: '10px',
    color: '#fff', // White text for headers
  },
  assignedUsersSection: {
    marginBottom: '20px',
    background: '#1D1A27', // Darker background for sections
    borderRadius: '8px',
    border: '1px solid #4B3B5C', // Border for section
    padding: '15px',
  },
  assignedUsersList: {
    border: '1px solid #3A2E4B', // Slightly lighter border for list
    borderRadius: '4px',
    maxHeight: '150px',
    overflowY: 'auto',
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  assignedUserItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 12px',
    borderBottom: '1px solid #3A2E4B', // Separator color
    backgroundColor: '#2D2540', // Item background, slightly darker than section
    '&:last-child': {
      borderBottom: 'none',
    },
  },
  availableUsersSection: {
    background: '#1D1A27', // Darker background for sections
    borderRadius: '8px',
    border: '1px solid #4B3B5C', // Border for section
    padding: '15px',
  },
  userList: {
    border: '1px solid #3A2E4B', // Slightly lighter border for list
    borderRadius: '4px',
    maxHeight: '200px',
    overflowY: 'auto',
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  userItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 12px',
    borderBottom: '1px solid #3A2E4B', // Separator color
    cursor: 'pointer',
    backgroundColor: '#2D2540', // Item background
    '&:hover': {
      backgroundColor: '#3A2E4B', // Hover effect
    },
  },
  userId: {
    width: '40px',
    color: '#999', // Gray for ID
    marginRight: '10px',
  },
  userName: {
    flex: 1,
    color: '#fff', // White for name
  },
  addButton: {
    color: '#5E4B7A', // Use primary button color for add
    fontWeight: 'bold',
    fontSize: '16px',
  },
  removeButton: {
    color: '#ff6b6b', // Error color for remove
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
  },
  noUsers: {
    padding: '10px',
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  buttonGroup: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '20px',
  },
  primaryButton: {
    background: '#5E4B7A', // Keep original submit button color
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'background-color 0.3s ease',
    '&:hover': {
      backgroundColor: '#7A629F',
    },
    '&:disabled': {
      backgroundColor: '#4B3B5C',
      cursor: 'not-allowed',
    },
  },
  secondaryButton: {
    background: '#4B3B5C', 
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'background-color 0.3s ease',
    '&:hover': {
      backgroundColor: '#5C4A6E',
    },
  },
  error: {
    color: '#ff6b6b', 
    margin: '10px 0',
    fontSize: '14px',
    textAlign: 'center',
  },
};

export default AddProject;