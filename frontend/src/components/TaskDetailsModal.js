import React, { useState } from 'react';
import { updateTask } from '../services/tasksApi';

const TaskDetailsModal = ({ show, task, onClose, onUpdate, projectId, users }) => {
  const [taskData, setTaskData] = useState({
    name: task.name || '',
    status: task.status || 'Inprogress',
    description: task.description || '',
    start_date: task.start_date || '10.10.2020',
    end_date: task.end_date || '10.10.2020',
    user_id: task.user_id || 'ahmet'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const updatedTask = {
        ...task,
        name: taskData.name,
        status: taskData.status,
        description: taskData.description,
        start_date: taskData.start_date,
        end_date: taskData.end_date,
        user_id: taskData.user_id
      };

      await updateTask(task.id, updatedTask);
      onUpdate(); 
      onClose(); 
    } catch (err) {
      setError(err.message || 'Failed to update task');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setTaskData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (!show) return null;

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modalContent}>
        <h2 style={styles.modalTitle}>EDIT SUMMARY</h2>
        
        <div style={styles.summarySection}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Task Name:</label>
            <input
              type="text"
              name="name"
              style={styles.input}
              value={taskData.name}
              onChange={handleInputChange}
            />
          </div>
        </div>

        <div style={styles.descriptionSection}>
          <h3 style={styles.sectionTitle}>Description</h3>
          <textarea
            name="description"
            style={styles.descriptionTextarea}
            value={taskData.description}
            onChange={handleInputChange}
            placeholder='"Write the Description"'
          />
        </div>

        <div style={styles.detailsGrid}>
          <div style={styles.detailItem}>
            <span style={styles.detailLabel}>Started Time</span>
            <input
              type="text"
              name="start_date"
              style={styles.dateInput}
              value={taskData.start_date}
              onChange={handleInputChange}
            />
          </div>
          <div style={styles.detailItem}>
            <span style={styles.detailLabel}>Finish Time</span>
            <input
              type="text"
              name="end_date"
              style={styles.dateInput}
              value={taskData.end_date}
              onChange={handleInputChange}
            />
          </div>
          <div style={styles.detailItem}>
            <span style={styles.detailLabel}>Status:</span>
            <select 
              name="status"
              style={styles.statusSelect}
              value={taskData.status}
              onChange={handleInputChange}
            >
              <option value="Not Started">Not Started</option>
              <option value="Inprogress">Inprogress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div style={styles.detailItem}>
            <span style={styles.detailLabel}>User ID:</span>
            <select
              name="user_id"
              style={styles.userSelect}
              value={taskData.user_id}
              onChange={handleInputChange}
            >
              {users.map(user => (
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
            onClick={onClose}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            style={styles.addButton}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save'}
          </button>
        </div>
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
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000
  },
  modalContent: {
    backgroundColor: '#2D2540',
    padding: '30px',
    borderRadius: '12px',
    width: '90%',
    maxWidth: '500px',
    color: '#fff',
    fontFamily: 'Segoe UI, sans-serif'
  },
  modalTitle: {
    fontSize: '20px',
    fontWeight: '600',
    marginBottom: '20px',
    color: '#fff'
  },
  summarySection: {
    marginBottom: '20px'
  },
  formGroup: {
    marginBottom: '15px'
  },
  label: {
    display: 'block',
    marginBottom: '5px',
    fontSize: '14px',
    color: '#D0D0D0'
  },
  input: {
    width: '100%',
    padding: '10px',
    border: '1px solid #4B3B5C',
    borderRadius: '6px',
    background: '#1D1A27',
    color: '#fff',
    fontSize: '14px'
  },
  descriptionSection: {
    marginBottom: '20px'
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '10px'
  },
  descriptionTextarea: {
    width: '100%',
    padding: '12px',
    border: '1px solid #4B3B5C',
    borderRadius: '6px',
    background: '#1D1A27',
    color: '#fff',
    fontSize: '14px',
    minHeight: '80px',
    resize: 'vertical'
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '15px',
    marginBottom: '20px'
  },
  detailItem: {
    display: 'flex',
    flexDirection: 'column'
  },
  detailLabel: {
    fontSize: '14px',
    color: '#D0D0D0',
    marginBottom: '5px'
  },
  dateInput: {
    padding: '8px',
    borderRadius: '6px',
    background: '#1D1A27',
    color: '#fff',
    border: '1px solid #4B3B5C',
    fontSize: '14px',
    width: '100%'
  },
  statusSelect: {
    padding: '8px',
    borderRadius: '6px',
    background: '#1D1A27',
    color: '#fff',
    border: '1px solid #4B3B5C',
    fontSize: '14px',
    width: '100%'
  },
  userSelect: {
    padding: '8px',
    borderRadius: '6px',
    background: '#1D1A27',
    color: '#fff',
    border: '1px solid #4B3B5C',
    fontSize: '14px',
    width: '100%'
  },
  divider: {
    height: '1px',
    background: '#4B3B5C',
    margin: '20px 0'
  },
  buttonGroup: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px'
  },
  cancelButton: {
    background: '#4B3B5C',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  addButton: {
    background: '#5E4B7A',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  error: {
    color: '#ff6b6b',
    marginBottom: '15px',
    fontSize: '14px',
    textAlign: 'center'
  }
};

export default TaskDetailsModal;