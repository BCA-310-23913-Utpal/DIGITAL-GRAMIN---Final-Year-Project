const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');

router.get('/', projectController.getProjectsByArea);
router.get('/:projectId', projectController.getProjectById);
router.post('/', projectController.createProject);
router.put('/:id', projectController.updateProject);

module.exports = router;
