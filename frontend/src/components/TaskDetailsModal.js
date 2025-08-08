import React, { useState, useEffect } from 'react';
import { updateTask } from '../services/projectApi';

const TaskDetailsModal = ({ show, task, onClose, onUpdate, projectId, users }) => {
  const [taskData, setTaskData] = useState({
    name: '',
    status: 'Opened',
    description: '',
    start_date: '',
    end_date: '',
    user_id: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);

  // Add debugging to see what data we're receiving
  useEffect(() => {
    console.log('Task prop changed:', task);
    if (task) {
      const initialData = {
        name: task.name || '',
        status: task.status || 'Opened',
        description: task.description || '', // Make sure this is being set
        start_date: task.start_date ? formatDateToYYYYMMDD(task.start_date) : '',
        end_date: task.end_date ? formatDateToYYYYMMDD(task.end_date) : '',
        user_id: task.user_id || ''
      };
      console.log('Setting initial task data:', initialData);
      setTaskData(initialData);
      setHasChanges(false);
      setError(null);
    }
  }, [task]);

  const formatDateToYYYYMMDD = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return '';
      }
      return date.toISOString().split('T')[0];
    } catch (e) {
      console.error("Error formatting date to YYYY-MM-DD:", e);
      return '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!hasChanges) {
      onClose();
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const updatedFields = {};
      
      // Trim all text fields before comparison
      const trimmedName = taskData.name.trim();
      const trimmedDescription = taskData.description.trim();

      // Check each field for changes
      if (trimmedName !== (task.name || '').trim()) {
        updatedFields.name = trimmedName;
      }
      
      // ALWAYS include description if it has changed OR if it's different from original
      if (trimmedDescription !== (task.description || '').trim()) {
        updatedFields.description = trimmedDescription;
      }
      
      if (taskData.status !== task.status) {
        updatedFields.status = taskData.status;
      }
      
      const currentStartDateFormatted = formatDateToYYYYMMDD(task.start_date);
      const currentEndDateFormatted = formatDateToYYYYMMDD(task.end_date);

      if (taskData.start_date !== currentStartDateFormatted) {
        updatedFields.start_date = taskData.start_date;
      }
      if (taskData.end_date !== currentEndDateFormatted) {
        updatedFields.end_date = taskData.end_date;
      }

      if (taskData.user_id !== task.user_id) {
        updatedFields.user_id = taskData.user_id;
      }

      if (taskData.status === 'Closed') {
        updatedFields.is_completed = true;
      } else if (taskData.status === 'Opened' || taskData.status === 'InProgress') {
        updatedFields.is_completed = false;
      }

      console.log('Updating task with fields:', updatedFields);
      console.log('Original task data:', task);

      const response = await updateTask(task.id, updatedFields);
      
      if (response.success) {
        onUpdate();
        onClose();
      } else {
        setError(response.message || 'Failed to update task');
      }
    } catch (err) {
      console.error('Error updating task:', err);
      setError(err.message || 'Failed to update task');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    console.log(`Input changed: ${name} = ${value}`); // Debug log
    
    setTaskData(prev => {
      const newData = {
        ...prev,
        [name]: value
      };
      
      // Check if any field has changed
      const hasChanged = Object.keys(newData).some(key => {
        if (key === 'start_date' || key === 'end_date') {
          const originalFormattedDate = formatDateToYYYYMMDD(task[key]);
          return newData[key] !== originalFormattedDate;
        }
        if (key === 'name' || key === 'description') {
          const originalValue = (task[key] || '').trim();
          const newValue = newData[key].trim();
          return newValue !== originalValue;
        }
        return newData[key] !== (task[key] || '');
      });
      
      console.log('Has changes:', hasChanged); // Debug log
      setHasChanges(hasChanged);
      return newData;
    });
  };

  const handleCancel = () => {
    if (hasChanges) {
      const confirmClose = window.confirm('You have unsaved changes. Are you sure you want to close?');
      if (!confirmClose) return;
    }
    onClose();
  };

  if (!show || !task) return null;

  const assignedUser = users?.find(user => user.id === taskData.user_id);

  return (
    <div style={styles.modalOverlay} onClick={(e) => e.target === e.currentTarget && handleCancel()}>
      <div style={styles.modalContent}>
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>EDIT SUMMARY</h2>
          <button style={styles.closeButton} onClick={handleCancel}>×</button>
        </div>
        
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formContent}>
            <div style={styles.summarySection}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Task Name: *</label>
                <input
                  type="text"
                  name="name"
                  style={styles.input}
                  value={taskData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter task name"
                />
              </div>
              
              <div style={styles.summaryDisplay}>
                <h4 style={styles.summaryTitle}>Current Assignment:</h4>
                <p style={styles.summaryText}>
                  <strong>Assigned to:</strong> {assignedUser ? `${assignedUser.name} (${assignedUser.id})` : 'Unassigned'}<br/>
                  <strong>Status:</strong> <span style={getStatusStyle(taskData.status)}>{taskData.status}</span><br/>
                  <strong>Duration:</strong> {taskData.start_date && taskData.end_date ? 
                    `${taskData.start_date} to ${taskData.end_date}` : 
                    'Not specified'}
                </p>
              </div>
            </div>

            <div style={styles.descriptionSection}>
              <h3 style={styles.sectionTitle}>Description</h3>
              <textarea
                name="description"
                style={styles.descriptionTextarea}
                value={taskData.description}
                onChange={handleInputChange}
                placeholder="Write the task description..."
                rows="4"
                maxLength="300"
              />
              <div style={styles.descriptionDebug}>
                Debug: Current description value: "{taskData.description}"
              </div>
              {taskData.status === 'Closed' && taskData.description && (
                <div style={styles.completedTaskNote}>
                  <strong>✓ Task Completed:</strong> Description preserved for reference
                </div>
              )}
            </div>

            <div style={styles.detailsGrid}>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Start Date</span>
                <input
                  type="date"
                  name="start_date"
                  style={styles.dateInput}
                  value={taskData.start_date}
                  onChange={handleInputChange}
                />
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>End Date</span>
                <input
                  type="date"
                  name="end_date"
                  style={styles.dateInput}
                  value={taskData.end_date}
                  onChange={handleInputChange}
                />
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Status: *</span>
                <select 
                  name="status"
                  style={styles.statusSelect}
                  value={taskData.status}
                  onChange={handleInputChange}
                  required
                >
                  <option value="Opened">Opened</option>
                  <option value="InProgress">In Progress</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Assigned User:</span>
                <select
                  name="user_id"
                  style={styles.userSelect}
                  value={taskData.user_id}
                  onChange={handleInputChange}
                >
                  <option value="">Unassigned</option>
                  {users?.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.id})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={styles.divider}></div>

            {error && <div style={styles.error}>{error}</div>}

            <div style={styles.buttonGroup}>
              <button 
                type="button" 
                style={styles.cancelButton}
                onClick={handleCancel}
                disabled={loading}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                style={{
                  ...styles.saveButton,
                  ...(hasChanges ? styles.saveButtonActive : styles.saveButtonInactive)
                }}
                disabled={loading || !hasChanges}
              >
                {loading ? 'Saving...' : hasChanges ? 'Save Changes' : 'No Changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

const getStatusStyle = (status) => {
  const baseStyle = {
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 'bold'
  };

  switch (status) {
    case 'Closed':
      return { ...baseStyle, backgroundColor: '#4CAF50', color: 'white' };
    case 'InProgress':
      return { ...baseStyle, backgroundColor: '#FF9800', color: 'white' };
    case 'Opened':
      return { ...baseStyle, backgroundColor: '#757575', color: 'white' };
    default:
      return baseStyle;
  }
};

const styles = {
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000
  },
  modalContent: {
    backgroundColor: '#2D2540',
    padding: '0',
    borderRadius: '12px',
    width: '90%',
    maxWidth: '600px',
    maxHeight: '90vh',
    color: '#fff',
    fontFamily: 'Segoe UI, sans-serif',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)'
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 30px',
    borderBottom: '1px solid #4B3B5C'
  },
  modalTitle: {
    fontSize: '20px',
    fontWeight: '600',
    margin: 0,
    color: '#fff'
  },
  closeButton: {
    background: 'none',
    border: 'none',
    color: '#D0D0D0',
    fontSize: '24px',
    cursor: 'pointer',
    padding: '0',
    width: '30px',
    height: '30px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    transition: 'all 0.2s'
  },
  summarySection: {
    padding: '20px 30px 10px',
    marginBottom: '10px'
  },
  formGroup: {
    marginBottom: '15px'
  },
  label: {
    display: 'block',
    marginBottom: '5px',
    fontSize: '14px',
    color: '#D0D0D0',
    fontWeight: '500'
  },
  input: {
    width: '100%',
    padding: '12px',
    border: '1px solid #4B3B5C',
    borderRadius: '6px',
    background: '#1D1A27',
    color: '#fff',
    fontSize: '14px',
    transition: 'border-color 0.2s',
    boxSizing: 'border-box'
  },
  descriptionSection: {
    padding: '0 30px',
    marginBottom: '20px'
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '10px',
    color: '#fff'
  },
  descriptionTextarea: {
    width: '100%',
    padding: '12px',
    border: '1px solid #4B3B5C',
    borderRadius: '6px',
    background: '#1D1A27',
    color: '#fff',
    fontSize: '14px',
    minHeight: '100px',
    resize: 'vertical',
    fontFamily: 'inherit',
    boxSizing: 'border-box'
  },
  descriptionDebug: {
    fontSize: '12px',
    color: '#888',
    marginTop: '5px',
    fontStyle: 'italic'
  },
  completedTaskNote: {
    marginTop: '10px',
    padding: '8px 12px',
    backgroundColor: '#1B4D3E',
    border: '1px solid #4CAF50',
    borderRadius: '6px',
    fontSize: '13px',
    color: '#4CAF50'
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '15px',
    padding: '0 30px',
    marginBottom: '20px'
  },
  detailItem: {
    display: 'flex',
    flexDirection: 'column'
  },
  detailLabel: {
    fontSize: '14px',
    color: '#D0D0D0',
    marginBottom: '5px',
    fontWeight: '500'
  },
  dateInput: {
    padding: '10px',
    borderRadius: '6px',
    background: '#1D1A27',
    color: '#fff',
    border: '1px solid #4B3B5C',
    fontSize: '14px',
    width: '100%',
    boxSizing: 'border-box'
  },
  statusSelect: {
    padding: '10px',
    borderRadius: '6px',
    background: '#1D1A27',
    color: '#fff',
    border: '1px solid #4B3B5C',
    fontSize: '14px',
    width: '100%',
    cursor: 'pointer'
  },
  userSelect: {
    padding: '10px',
    borderRadius: '6px',
    background: '#1D1A27',
    color: '#fff',
    border: '1px solid #4B3B5C',
    fontSize: '14px',
    width: '100%',
    cursor: 'pointer'
  },
  summaryDisplay: {
    backgroundColor: '#1D1A27',
    padding: '15px',
    borderRadius: '8px',
    border: '1px solid #4B3B5C',
    marginTop: '15px'
  },
  summaryTitle: {
    fontSize: '14px',
    fontWeight: '600',
    marginBottom: '10px',
    color: '#D0D0D0'
  },
  summaryText: {
    fontSize: '13px',
    color: '#B0B0B0',
    lineHeight: '1.5',
    margin: 0
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%'
  },
  formContent: {
    flex: 1,
    overflowY: 'auto',
    maxHeight: 'calc(90vh - 140px)'
  },
  divider: {
    height: '1px',
    background: '#4B3B5C',
    margin: '20px 30px'
  },
  buttonGroup: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    padding: '20px 30px',
    borderTop: '1px solid #4B3B5C',
    backgroundColor: '#2D2540',
    marginTop: 'auto',
    flexShrink: 0
  },
  cancelButton: {
    background: '#4B3B5C',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '12px 24px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s'
  },
  saveButton: {
    border: 'none',
    borderRadius: '6px',
    padding: '12px 24px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s'
  },
  saveButtonActive: {
    background: '#5E4B7A',
    color: '#fff'
  },
  saveButtonInactive: {
    background: '#3A3A3A',
    color: '#888',
    cursor: 'not-allowed'
  },
  error: {
    color: '#ff6b6b',
    marginBottom: '15px',
    fontSize: '14px',
    textAlign: 'center',
    padding: '10px',
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderRadius: '6px',
    border: '1px solid rgba(255, 107, 107, 0.3)',
    margin: '0 30px 15px'
  }
};

export default TaskDetailsModal;