import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AddTaskModal from '../components/AddTaskModal';
import { getprojectTasks } from '../services/projectApi';

const ProjectDetails = ({ user }) => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const isAdmin = user && user.is_admin;

  useEffect(() => {
    const fetchProjectData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await getprojectTasks(projectId);
        console.log('API Response:', response);
        
        if (response.success) {
          setProject({
            id: response.data.project_id,
            name: response.data.project_name,
            description: response.data.project_description,
            users: response.data.users || []
          });
          
          // Ensure tasks is always an array
          const receivedTasks = Array.isArray(response.data.tasks) 
            ? response.data.tasks.map(task => ({
                ...task,
                // Add any missing required fields with defaults
                status: task.status || 'Not Started',
                start_date: task.start_date || null,
                end_date: task.end_date || null
              }))
            : [];
            
          setTasks(receivedTasks);
        } else {
          setError(response.message || 'Failed to load project data');
        }
      } catch (err) {
        console.error('Error fetching project:', err);
        setError('Network error. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProjectData();
  }, [projectId, refreshKey]);

  const handleTaskAdded = async () => {
    try {
      setLoading(true);
      const response = await getprojectTasks(projectId);
      if (response.success) {
        setTasks(response.data.tasks || []);
      }
    } catch (err) {
      console.error('Error refreshing tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loading}>Loading project details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.error}>{error}</div>
        <div style={styles.buttonGroup}>
          <button 
            style={styles.retryButton}
            onClick={handleRefresh}
          >
            Retry
          </button>
          <button 
            style={styles.backButton}
            onClick={() => navigate(-1)}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.error}>Project not found</div>
        <button 
          style={styles.backButton}
          onClick={() => navigate(-1)}
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header Section */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <button
            style={styles.backButton}
            onClick={() => navigate(-1)}
          >
            ← Back
          </button>
          <h1 style={styles.projectTitle}>Project: {project.name}</h1>
        </div>
        <div style={styles.headerRight}>
          <button 
            style={styles.refreshButton}
            onClick={handleRefresh}
            title="Refresh data"
          >
            ↻ Refresh
          </button>
          {isAdmin && (
            <button 
              style={styles.addButton}
              onClick={() => setShowAddTaskModal(true)}
            >
              + Add Task
            </button>
          )}
        </div>
      </div>

      {/* Project Description */}
      <div style={styles.descriptionContainer}>
        <h3 style={styles.sectionTitle}>Description</h3>
        <p style={styles.descriptionText}>
          {project.description || 'No description available'}
        </p>
      </div>

      {/* Tasks Section */}
      <div style={styles.sectionContainer}>
        <div style={styles.sectionHeader}>
          <h3 style={styles.sectionTitle}>Tasks ({tasks.length})</h3>
          {tasks.length > 0 && (
            <button 
              style={styles.smallRefreshButton}
              onClick={handleRefresh}
              title="Refresh tasks"
            >
              ↻
            </button>
          )}
        </div>
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>ID</th>
                <th style={styles.th}>Task Name</th>
                <th style={styles.th}>Assigned To</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Start Date</th>
                <th style={styles.th}>End Date</th>
              </tr>
            </thead>
            <tbody>
              {tasks.length > 0 ? (
                tasks.map(task => (
                  <tr key={task.id} style={styles.tr}>
                    <td style={styles.td}>{task.id}</td>
                    <td style={styles.td}>{task.name}</td>
                    <td style={styles.td}>
                      {task.user_id ? `User ${task.user_id}` : 'Unassigned'}
                    </td>
                    <td style={{
                      ...styles.td,
                      color: getStatusColor(task.status),
                      fontWeight: 'bold'
                    }}>
                      {task.status}
                    </td>
                    <td style={styles.td}>
                      {task.start_date ? formatDate(task.start_date) : 'N/A'}
                    </td>
                    <td style={styles.td}>
                      {task.end_date ? formatDate(task.end_date) : 'N/A'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={styles.noTasks}>
                    No tasks found for this project
                    <button 
                      style={styles.smallRetryButton}
                      onClick={handleRefresh}
                    >
                      Try Again
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Task Modal */}
      {showAddTaskModal && (
        <AddTaskModal
          show={showAddTaskModal}
          onClose={() => setShowAddTaskModal(false)}
          onTaskAdded={() => {
            setShowAddTaskModal(false);
            handleRefresh();
          }}
          projectId={project.id}
          users={project.users}
        />
      )}
    </div>
  );
};

// Helper functions
const formatDate = (dateString) => {
  try {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return isNaN(date.getTime()) 
      ? 'Invalid Date' 
      : date.toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'short', 
          day: 'numeric' 
        });
  } catch (e) {
    console.error('Error formatting date:', e);
    return 'Invalid Date';
  }
};

const getStatusColor = (status) => {
  if (!status) return '#9E9E9E';
  switch (status.toLowerCase()) {
    case 'completed': return '#4CAF50';
    case 'in progress': return '#FFC107';
    case 'not started': return '#F44336';
    default: return '#9E9E9E';
  }
};

const styles = {
  container: {
    padding: '24px',
    backgroundColor: '#1a1723',
    minHeight: '100vh',
    color: '#ffffff',
    fontFamily: 'Segoe UI, sans-serif',
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#1a1723',
  },
  loading: {
    color: '#ffffff',
    fontSize: '18px',
  },
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#1a1723',
  },
  error: {
    color: '#ff6b6b',
    fontSize: '18px',
    marginBottom: '20px',
    textAlign: 'center',
    maxWidth: '80%',
  },
  buttonGroup: {
    display: 'flex',
    gap: '10px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '10px',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '10px',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  projectTitle: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#ffffff',
    margin: 0,
  },
  backButton: {
    background: '#5E4B7A',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    padding: '8px 16px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all 0.2s',
    ':hover': {
      background: '#6d5a8a',
    },
  },
  addButton: {
    background: '#6a1b9a',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s',
    ':hover': {
      background: '#7d2db3',
    },
  },
  refreshButton: {
    background: '#4B3B5C',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    padding: '8px 16px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all 0.2s',
    ':hover': {
      background: '#5E4B7A',
    },
  },
  descriptionContainer: {
    marginBottom: '32px',
    padding: '16px',
    backgroundColor: '#23222A',
    borderRadius: '8px',
  },
  descriptionText: {
    color: '#D0D0D0',
    lineHeight: '1.6',
    whiteSpace: 'pre-line',
  },
  sectionContainer: {
    marginBottom: '32px',
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '16px',
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: '500',
    color: '#ffffff',
    margin: 0,
  },
  smallRefreshButton: {
    background: 'transparent',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    padding: '5px 8px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all 0.2s',
    ':hover': {
      background: '#4B3B5C',
    },
  },
  tableContainer: {
    overflowX: 'auto',
    borderRadius: '8px',
    border: '1px solid #4B3B5C',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    backgroundColor: '#2D2540',
    color: '#ffffff',
    fontWeight: '500',
    padding: '12px 16px',
    textAlign: 'left',
    borderBottom: '1px solid #4B3B5C',
  },
  tr: {
    backgroundColor: '#23222A',
    ':hover': {
      backgroundColor: '#2D2540',
    },
  },
  td: {
    padding: '12px 16px',
    color: '#D0D0D0',
    borderBottom: '1px solid #4B3B5C',
    whiteSpace: 'nowrap',
  },
  noTasks: {
    textAlign: 'center',
    padding: '20px',
    color: '#9E9E9E',
  },
  retryButton: {
    background: '#5E4B7A',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all 0.2s',
    ':hover': {
      background: '#6d5a8a',
    },
  },
  smallRetryButton: {
    background: 'transparent',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    padding: '5px 10px',
    cursor: 'pointer',
    fontSize: '14px',
    marginLeft: '10px',
    transition: 'all 0.2s',
    ':hover': {
      background: '#4B3B5C',
    },
  },
};

export default ProjectDetails;