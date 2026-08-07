const express = require("express");
const router = express.Router();

const projectController = require ('../controllers/projectController');
const { authenticateToken, isAdmin } = require('../middleware/authmiddleware');
const { projectSchema } = require('../util/projectValidations');
const {validate} = require('../middleware/validation');

router.post('/addprojects', authenticateToken, isAdmin, validate(projectSchema), projectController.addProject);
router.get('/getprojects', authenticateToken, isAdmin, projectController.getprojects);
router.post('/adduserproject/:id',authenticateToken,isAdmin,projectController.adduserproject);
router.get('/getProjectDetails/:id', authenticateToken,isAdmin,projectController.getProjectDetails);
router.put('/updateprojects/:id', authenticateToken, isAdmin, validate(projectSchema), projectController.updateProject);
router.delete('/deleteprojects/:id', authenticateToken, isAdmin, projectController.deleteProject);
router.delete('/deleteUserproject/:id/:user_id',authenticateToken,isAdmin,projectController.deleteUserproject);
router.get('/getprojectUsers/:id', authenticateToken,isAdmin, projectController.getprojectUsers);
router.get('/getprojectTasks/:id', authenticateToken, isAdmin, projectController.getprojectTasks);

module.exports = router;