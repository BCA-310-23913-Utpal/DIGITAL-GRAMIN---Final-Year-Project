const Project = require('../models/Project');

exports.getProjectsByArea = async (req, res) => {
  const { district, block, village } = req.query;
  try {
    const projects = await Project.findAll({
      where: { district, block, village }
    });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProjectById = async (req, res) => {
  const { projectId } = req.params;
  try {
    const project = await Project.findOne({ where: { projectId } });
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createProject = async (req, res) => {
  try {
    const project = await Project.create(req.body);
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProject = async (req, res) => {
  const { id } = req.params;
  try {
    const [updated] = await Project.update(req.body, { where: { id } });
    if (!updated) return res.status(404).json({ message: 'Project not found' });
    const updatedProject = await Project.findByPk(id);
    res.json(updatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
