const db = require('../config/db');
const { isProjectExisting, isUserInProject } = require('../controllers/projectController');

async function isUserExisting(user_id) {
    const result = await db.query(
        `SELECT id FROM users WHERE id = $1`,
        [user_id]
    );
    return result.rows.length > 0;
}

async function isTaskExist(task_id) {
    const result = await db.query(
        `SELECT id FROM tasks WHERE id = $1`,
        [task_id]
    );
    return result.rows.length > 0;
}

const addTask = async (req, res) => {
    try {
        const { name,description, status , start_date, end_date, user_id, project_id , is_completed} = req.body;

        if (!name || !start_date || !end_date || !user_id) {
            return res.status(400).json({
                success: false,
                message: 'name, start_date, end_date, and user_id are required.'
            });
        }

        const userExists = await isUserExisting(user_id);
        if (!userExists) {
            return res.status(404).json({
                success: false,
                message: 'User not found!'
            });
        }

        const projectExists = await isProjectExisting(project_id)
          if(!projectExists){
             return res.status(404).json({
                success:false,
                message:'project Not found to add!'
             });
          }

          const isProjectMember = await isUserInProject(project_id,user_id);

        if(!isProjectMember){
            return res.status(403).json({
                success: false,
                message: `This user is not a member of the project`
            });
        }



        const newTask = await db.query(
            `INSERT INTO tasks (admin_id,name,description, status, is_completed, start_date, end_date, user_id, project_id)
             VALUES ($1, $2, $3, $4, $5, $6, $7 ,$8,$9)
             RETURNING *`,
            [req.user.id,name,description, status, is_completed, start_date, end_date, user_id, project_id ]
        );

        return res.status(201).json({
            success: true,
            message: 'Task created successfully.',
            data: newTask.rows[0]
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Server error while adding task.'
        });
    }
};

const getTask = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user?.id;

        if (!user_id) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        if (!(await isUserExisting(user_id))) {
            return res.status(404).json({
                success: false,
                message: 'User not found!'
            });
        }

        if (!(await isTaskExist(id))) {
            return res.status(404).json({
                success: false,
                message: 'Task not found!'
            });
        }

        const task = await db.query(
            `SELECT id, name,description ,status, is_completed, start_date, end_date, user_id, project_id 
             FROM tasks 
             WHERE id = $1 AND user_id = $2`,
            [id, user_id]
        );

        if (task.rows.length === 0) {
            return res.status(403).json({
                success: false,
                message: 'Access denied or task not found for this user'
            });
        }

        return res.status(200).json({
            success: true,
            data: task.rows[0] 
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Server error while fetching task.'
        });
    }
};

const updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        const { name,description, status, is_completed, start_date, end_date, user_id } = req.body;

        if (!name && !description && !status && is_completed === undefined && !start_date && !end_date && !user_id) {
            return res.status(400).json({ 
                success: false, 
                message: 'At least one update is required' 
            });
        }

        if (!(await isTaskExist(id))) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        const taskResult = await db.query(
            'SELECT project_id, user_id AS current_user_id FROM tasks WHERE id = $1',
            [id]
        );
        const { project_id, current_user_id } = taskResult.rows[0];

        if (user_id !== undefined && user_id !== current_user_id) {
            if (!(await isUserInProject(project_id, user_id))) {
                return res.status(403).json({
                    success: false,
                    message: 'Cannot assign task to non-project member'
                });
            }
        }

        const updatedTask = await db.query(
            `UPDATE tasks SET
              name = COALESCE($1, name),
              description = COALESCE($2, description),
              status = COALESCE($3, status),
              is_completed = COALESCE($4, is_completed),
              start_date = COALESCE($5, start_date),
              end_date = COALESCE($6, end_date),
              user_id = COALESCE($7, user_id),
              updated_at = CURRENT_TIMESTAMP
             WHERE id = $8
             RETURNING *`,
            [name, description, status, is_completed, start_date, end_date, user_id, id]
          );
        

        return res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            data: updatedTask.rows[0]
        });

    } catch (error) {
        console.error('Error updating task:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error during task update'
        });
    }
};

const deleteTask = async (req,res) =>{
    try{
        const {id} = req.params;
        
        if(!(await isTaskExist(id))){
            return res.status(404).json({
                success:false,
                message:`Task Not found !`
            });
        }

        const task = await db.query(
            `DELETE FROM tasks WHERE id = $1 RETURNING id`,
            [id]
        );

        res.status(200).json({
            success:true,
            message:`Task Deleted Successfully`
        });

    }catch(error){
    console.error('Error Deleting the task',error);
    res.status(500).json({
        success:false,
        message:`Server Error During deleting task`
    });
    }
}

const userStatustask = async (req, res) => {
    try {
        const { id } = req.params;
        const { task_status } = req.body;

        if (!req.user) {
            return res.status(403).json({
                success: false,
                message: `You are not authenticated`
            });
        }

        if (!(await isTaskExist(id))) {
            return res.status(404).json({
                success: false,
                message: `Task not found!`
            });
        }

        const updatedTask = await db.query(
            `UPDATE tasks SET status = $1 WHERE id = $2 RETURNING *`,
            [task_status, id]
        );

        return res.status(200).json({
            success: true,
            message: `User status updated successfully`,
            data: updatedTask.rows[0]
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: `Server Error`
        });
    }
};

const getTasks = async (req, res) => {
  try {
    const tasks = await db.query('SELECT * FROM tasks');
    res.status(200).json({
       success: true,
       data: tasks.rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
       success: false,
       message: 'Server Error'
    });
  }
};

const getTasksByProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const tasks = await db.query(
      'SELECT * FROM tasks WHERE project_id = $1',
       [projectId]
    );
    res.status(200).json({ 
       success: true,
       data: tasks.rows 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
       success: false,
       message: 'Server Error'
    });
  }
};

module.exports = {
  isUserExisting,
  isTaskExist,
  addTask,
  getTask,
  updateTask,
  deleteTask,
  userStatustask,
  getTasks,
  getTasksByProject
};



