import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AddTaskModal from '../components/AddTaskModal';
import TaskDetailsModal from '../components/TaskDetailsModal'; 
import { getprojectTasks, deleteTask } from '../services/projectApi';
import { getAllUsers } from '../services/authApi'; 

const ProjectDetails = ({ user }) => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showTaskDetailsModal, setShowTaskDetailsModal] = useState(false);
  
  // The isAdmin check is removed
  // const isAdmin = user && user.is_admin;

  useEffect(() => {
    const fetchProjectData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await getprojectTasks(projectId);
        const usersResponse = await getAllUsers(); 
        
        if (response.success && response.data) {
          const projectData = {
            id: response.data.project_id,
            name: response.data.project_name,
            description: response.data.project_description,
            admin_id: response.data.admin_id,
            users: usersResponse.data || [] 
          };
          
          setProject(projectData);
          setTasks(response.data.tasks || []);
        }
      } catch (err) {
        console.error('Error:', err);
        setError(err.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    if (projectId) {
      fetchProjectData();
    } else {
      setError('No project ID provided');
      setLoading(false);
    }
  }, [projectId]);

  const handleTaskAdded = async () => {
    try {
      setLoading(true);
      const response = await getprojectTasks(projectId);
      if (response.success && response.data) {
        setTasks(response.data.tasks || []);
      }
    } catch (err) {
      console.error('Error refreshing tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskDetails = (task) => {
    setSelectedTask(task);
    setShowTaskDetailsModal(true);
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }
  
    try {
      setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
      
      const response = await deleteTask(taskId);
      
      if (response.success) {
        toast.success('Task deleted successfully!');
        setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
      } else {
        toast.error(response.message || 'Failed to delete task');
        const originalTasks = await getprojectTasks(projectId);
        setTasks(originalTasks.data.tasks || []);
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      const errorMessage = error.response?.data?.message 
        || error.message 
        || 'An unexpected error occurred';
      toast.error(errorMessage);
      
      const originalTasks = await getprojectTasks(projectId);
      setTasks(originalTasks.data.tasks || []);
    }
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
        <button 
          style={styles.retryButton}
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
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
            style={styles.addButton}
            onClick={() => setShowAddTaskModal(true)}
          >
            + Add Task
          </button>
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
        <h3 style={styles.sectionTitle}>Tasks ({tasks.length})</h3>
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
                <th style={styles.th}>Actions</th>
                {/* The isAdmin check is removed here */}
                <th style={styles.th}>Delete</th>
              </tr>
            </thead>
            <tbody>
              {tasks.length > 0 ? (
                tasks.map(task => (
                  <tr key={task.id} style={styles.tr}>
                    <td style={styles.td}>{task.id}</td>
                    <td style={styles.td}>{task.name}</td>
                    <td style={styles.td}>{task.user_name || 'Unassigned'}</td>
                    <td style={{...styles.td, color: getStatusColor(task.status)}}>
                      {task.status || 'Not Started'}
                    </td>
                    <td style={styles.td}>
                      {task.start_date ? formatDate(task.start_date) : 'N/A'}
                    </td>
                    <td style={styles.td}>
                      {task.end_date ? formatDate(task.end_date) : 'N/A'}
                    </td>
                    <td style={styles.td}>
                      <span 
                        style={styles.detailsIcon}
                        onClick={() => handleTaskDetails(task)}
                        title="Details"
                      >
                        📁
                      </span>
                    </td>
                    {/* The isAdmin check is removed here */}
                    <td style={styles.td}>
                      <button
                        style={styles.deleteButton}
                        onClick={() => handleDeleteTask(task.id)}
                        title="Delete Task"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} style={styles.noTasks}>
                    No tasks found for this project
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
          onTaskAdded={handleTaskAdded}
          projectId={project.id}
          users={project.users}
        />
      )}

      {/* Task Details Modal */}
      {showTaskDetailsModal && selectedTask && (
        <TaskDetailsModal
          show={showTaskDetailsModal}
          task={selectedTask}
          onClose={() => setShowTaskDetailsModal(false)}
          onUpdate={handleTaskAdded}
          projectId={project.id}
          users={project.users}
        />
      )}
    </div>
  );
};

// Helper functions
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case 'completed':
      return '#4CAF50';
    case 'in progress':
      return '#FFC107';
    case 'not started':
      return '#F44336';
    default:
      return '#9E9E9E';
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
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
  },
  projectTitle: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#ffffff',
    margin: '0 0 0 16px',
  },
  backButton: {
    background: '#5E4B7A',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    padding: '8px 16px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  headerRight: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center'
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
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#8e24aa'
    }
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
  },
  sectionContainer: {
    marginBottom: '32px',
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: '500',
    color: '#ffffff',
    marginBottom: '16px',
  },
  tableContainer: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'separate',
    borderSpacing: '0 8px',
  },
  th: {
    backgroundColor: '#2D2540',
    color: '#ffffff',
    fontWeight: '500',
    padding: '12px 16px',
    textAlign: 'left',
  },
  tr: {
    backgroundColor: '#23222A',
  },
  td: {
    padding: '12px 16px',
    color: '#D0D0D0',
    borderBottom: '1px solid #4B3B5C',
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
  },
  detailsIcon: {
    cursor: 'pointer',
    fontSize: '16px',
    '&:hover': {
      color: '#5E4B7A'
    }
  },
  deleteButton: {
    background: 'transparent',
    border: 'none',
    color: '#ff6b6b',
    cursor: 'pointer',
    fontSize: '16px',
    padding: '8px',
    '&:hover': {
      color: '#ff0000'
    }
  },
};

export default ProjectDetails;