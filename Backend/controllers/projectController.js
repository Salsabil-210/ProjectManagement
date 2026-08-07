const db = require('../config/db');

async function isUsersExisting(user_ids) {
    if (!Array.isArray(user_ids)) user_ids = [user_ids];
    if (user_ids.length === 0) 
        return false;
    const result = await db.query(
        `SELECT id FROM users WHERE id = ANY($1::int[])`,
        [user_ids]
    );
    return result.rows.length === user_ids.length;
}

async function isProjectExisting(project_id){
    const projectExist = await db.query(
        `SELECT id FROM projects WHERE id =$1`,
        [project_id]
    );
    return projectExist.rows.length > 0;
}

async function isUserInProject(project_id,user_id) {
    const result = await db.query(
      `SELECT  1 FROM project_users 
       WHERE project_id = $1 AND user_id = $2`,
      [project_id,user_id]
    );
    return result.rowCount > 0; 
  }

const addProject = async (req, res) => {
    try {
        const { name, description, start_date, end_date, user_ids } = req.body;

        
        if (!name || !description || !start_date || !end_date || !user_ids || !Array.isArray(user_ids) || user_ids.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'All fields and at least one user are required.'
            });
        }

    
        await db.query('BEGIN');

        try {
            
            const usersCheck = await db.query(
                'SELECT id FROM users WHERE id = ANY($1::int[])',
                [user_ids]
            );
            
            if (usersCheck.rowCount !== user_ids.length) {
                await db.query('ROLLBACK');
                return res.status(400).json({
                    success: false,
                    message: 'One or more user IDs do not exist'
                });
            }

           
            const newProject = await db.query(
                'INSERT INTO projects (admin_id, name, description, start_date, end_date, user_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
                [req.user.id, name, description, start_date, end_date, req.user.id] // Using admin_id as user_id or you can pass user_ids[0] if you want
            );
            const projectId = newProject.rows[0].id;

            
            await db.query(
                `INSERT INTO project_users (project_id, user_id)
                 SELECT $1, unnest($2::int[])`,
                [projectId, user_ids]
            );

            await db.query('COMMIT');
            
            return res.status(201).json({
                success: true,
                message: 'Project created successfully with all users assigned',
                data: {
                    project: newProject.rows[0],
                    assigned_users: user_ids
                }
            });

        } catch (error) {
            await db.query('ROLLBACK');
            throw error; 
        }

    } catch (error) {
        console.error('Error creating project:', error);
        
        return res.status(500).json({ 
            success: false, 
            message: 'Failed to create project',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

const getprojects = async (req, res) => {
    try {
        let projectsQuery;
        if (req.user.is_admin) {
         
            projectsQuery = await db.query(
                'SELECT * FROM projects ORDER BY created_at DESC'
            );
        } else {
            
            projectsQuery = await db.query(
                `SELECT p.* FROM projects p
                 JOIN project_users pu ON p.id = pu.project_id
                 WHERE pu.user_id = $1
                 ORDER BY p.created_at DESC`,
                [req.user.id]
            );
        }

        const projectList = projectsQuery.rows;

      
        for (const project of projectList) {
            const users = await db.query(
                'SELECT u.id, u.name, u.surname, u.email FROM users u JOIN project_users pu ON u.id = pu.user_id WHERE pu.project_id = $1',
                [project.id]
            );
            project.user_ids = users.rows.map(u => u.id);
            project.users = users.rows;
        }

        res.status(200).json({ 
            success: true, 
            data: projectList,
            is_admin: req.user.is_admin 
        });
    } catch (error) {
        console.error('Error fetching projects:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching projects.' 
        });
    }
};

const getProjectDetails = async (req, res) => {
    try {
      const { id } = req.params;
      
      const project = await db.query(
        `SELECT p.*, 
         json_agg(json_build_object('id', u.id,'name', u.name, 'email', u.email)) as users
         FROM projects p
         LEFT JOIN project_users pu ON p.id = pu.project_id
         LEFT JOIN users u ON pu.user_id = u.id
         WHERE p.id = $1
         GROUP BY p.id`,
        [id]
      );
  
      if (project.rows.length === 0) {
        return res.status(404).json({ 
          success: false, 
          message: 'Project not found' 
        });
      }
  
      res.json({
        success: true,
        data: project.rows[0]
      });
    } catch (error) {
      console.error('Error fetching project details:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error fetching project details' 
      });
    }
};
   
const updateProject = async (req, res) => {
    try {
        const { name, description, start_date, end_date, user_ids } = req.body;
        const { id } = req.params;

        if (!name || !description || !start_date || !end_date || !user_ids || !Array.isArray(user_ids)) {
            return res.status(400).json({ 
                success: false, 
                message: 'All fields are required.' 
            });
        }

        if (!(await isProjectExisting(id))) {
            return res.status(404).json({
                success: false,
                message: `This project ID doesn't exist`
            });
        }

        // Start transaction
        await db.query('BEGIN');

        try {
            // 1. Update project details
            const updatedProject = await db.query(
                `UPDATE projects 
                 SET name = $1, description = $2, start_date = $3, end_date = $4 
                 WHERE id = $5 
                 RETURNING *`,
                [name, description, start_date, end_date, id]
            );

            // 2. Clear existing users
            await db.query('DELETE FROM project_users WHERE project_id = $1', [id]);

            // 3. Add new users (using batch insert for better performance)
            if (user_ids.length > 0) {
                await db.query(
                    `INSERT INTO project_users (project_id, user_id)
                     SELECT $1, unnest($2::int[])`,
                    [id, user_ids]
                );
            }

            // Commit transaction
            await db.query('COMMIT');

            // 4. Get the updated project with users
            const projectWithUsers = await db.query(
                `SELECT p.*, array_agg(pu.user_id) as user_ids
                 FROM projects p
                 LEFT JOIN project_users pu ON p.id = pu.project_id
                 WHERE p.id = $1
                 GROUP BY p.id`,
                [id]
            );

            res.status(200).json({
                success: true, 
                message: 'Project updated successfully', 
                data: {
                    project: updatedProject.rows[0],
                    user_ids: user_ids
                }
            });

        } catch (error) {
            await db.query('ROLLBACK');
            throw error;
        }

    } catch (error) {
        console.error('Error updating project:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

const deleteProject = async (req, res) => {
    try {
        const { id } = req.params;

        if (!(await isProjectExisting(id))) {
            return res.status(404).json({
                 success: false, 
                 message: 'Project not found!'
                 });
        }
        const project = await db.query(
            `DELETE FROM projects WHERE id = $1 RETURNING id`,
            [id]
        );

        return res.status(200).json({
            success: true,
            message: `Project deleted successfully`
        });
    } catch (error) {
        console.error(`Error deleting the project:`, error);
        return res.status(500).json({
            success: false,
            message: `Server error while deleting the project`
        });
    }
};

const adduserproject = async (req, res) => {
    try {
        const { id } = req.params;
        const { user_ids } = req.body;

        
        if (!user_ids || !Array.isArray(user_ids)) {
            return res.status(400).json({
                success: false,
                message: 'user_ids array is required'
            });
        }

        if (user_ids.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'At least one user_id is required'
            });
        }

        if (!(await isProjectExisting(id))) {
            return res.status(404).json({
                success: false,
                message: 'Project not found!'
            });
        }

        if (!(await isUsersExisting(user_ids))) {
            return res.status(404).json({
                success: false,
                message: 'One or more users not found'
            });
        }

        const existingUsers = await db.query(
            'SELECT user_id FROM project_users WHERE project_id = $1 AND user_id = ANY($2::int[])',
            [id, user_ids]
        );

        const existingUserIds = existingUsers.rows.map(row => row.user_id);
        const newUserIds = user_ids.filter(id => !existingUserIds.includes(id));

        if (newUserIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'This user is already a member of this project'
            });
        }

        for (const userId of newUserIds) {
            await db.query(
                'INSERT INTO project_users (project_id, user_id) VALUES ($1, $2)',
                [id, userId]
            );
        }

        return res.status(200).json({
            success: true,
            message: 'Users added to project successfully',
            data: {
                added_count: newUserIds.length,
                existing_count: existingUserIds.length
            }
        });
    } catch (error) {
        console.error('Error adding users to project:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error while adding users to project'
        });
    }
};

const deleteUserproject = async (req, res) => {
    const { user_id, id } = req.params;
    
    try {
        const result = await db.query(`
            WITH deleted AS (
                DELETE FROM project_users 
                WHERE project_id = $1 AND user_id = $2
                RETURNING *
            )
            SELECT 
                (SELECT COUNT(*) FROM deleted) AS deleted_count,
                (SELECT EXISTS(SELECT 1 FROM projects WHERE id = $1)) AS project_exists
        `, [id, user_id]);

        const { deleted_count, project_exists } = result.rows[0];

        if (!project_exists) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        if (deleted_count === 0) {
            return res.status(404).json({
                success: false,
                message: 'User was not in this project'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'User removed from project'
        });

    } catch (error) {
        console.error('Delete error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error during removal'
        });
    }
}
   
const getprojectUsers = async (req, res) => {
    try {
        const { id } = req.params;

        if (!(await isProjectExisting(id))) {
            return res.status(404).json({
                success: false,
                message: 'Project not found!'
            });
        }

        const users = await db.query(
            `SELECT u.id, u.name, u.email 
             FROM users u 
             JOIN project_users pu ON u.id = pu.user_id 
             WHERE pu.project_id = $1`,
            [id]
        );

        return res.status(200).json({
            success: true,
            data: users.rows
        });

    } catch(error) {
        console.error('Error fetching project users:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error while fetching project users'
        });
    }
}

const getprojectTasks = async(req,res) => {
    try {
        const { id } = req.params;
       
        if (!(await isProjectExisting(id))) {
            return res.status(404).json({
                success: false,
                message: "The project doesn't exist!"
            });
        }

        const projectResult = await db.query(
            `SELECT 
                p.id as project_id, 
                p.name as project_name,
                p.description as project_description,
                p.admin_id
            FROM projects p
            WHERE p.id = $1`,
            [id]
        );

        if (projectResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const usersResult = await db.query(
            `SELECT u.id, u.name, u.surname, u.email 
             FROM users u 
             JOIN project_users pu ON u.id = pu.user_id 
             WHERE pu.project_id = $1`,
            [id]
        );

        const tasksResult = await db.query(
            `SELECT 
                t.id,
                t.name,
                t.status,
                t.start_date,
                t.end_date,
                t.user_id,
                t.created_at,
                u.name as user_name,
                u.surname as user_surname
            FROM tasks t
            LEFT JOIN users u ON t.user_id = u.id
            WHERE t.project_id = $1
            ORDER BY t.created_at DESC`,
            [id]
        );

        const formattedTasks = tasksResult.rows.map(task => ({
            id: task.id,
            name: task.name,
            status: task.status,
            start_date: task.start_date,
            end_date: task.end_date,
            user_id: task.user_id,
            user_name: task.user_name ? `${task.user_name} ${task.user_surname || ''}`.trim() : null,
            created_at: task.created_at
        }));

        const responseData = {
            project_id: projectResult.rows[0].project_id,
            project_name: projectResult.rows[0].project_name,
            project_description: projectResult.rows[0].project_description,
            admin_id: projectResult.rows[0].admin_id,
            users: usersResult.rows,
            tasks: formattedTasks
        };

        return res.status(200).json({
            success: true,
            data: responseData
        });

    } catch (error) {
        console.error('Error fetching project tasks:', error);
        return res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

module.exports = {
    isUsersExisting,
    isProjectExisting,
    isUserInProject,
    addProject,
    getprojects,
    getProjectDetails,
    updateProject,
    deleteProject,
    adduserproject,
    deleteUserproject,
    getprojectUsers,
    getprojectTasks
};

