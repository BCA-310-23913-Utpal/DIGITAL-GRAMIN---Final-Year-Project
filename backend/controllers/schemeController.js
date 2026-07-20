const Scheme = require('../models/Scheme');

exports.getSchemes = async (req, res) => {
  try {
    const schemes = await Scheme.findAll();
    res.json(schemes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.addScheme = async (req, res) => {
  try {
    const scheme = await Scheme.create(req.body);
    res.status(201).json(scheme);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
