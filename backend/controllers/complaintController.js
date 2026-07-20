const Complaint = require('../models/Complaint');

exports.submitComplaint = async (req, res) => {
  try {
    const complaintId = `BR-GRIEV-${Date.now()}`;
    const complaint = await Complaint.create({ ...req.body, complaintId });
    res.status(201).json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getComplaints = async (req, res) => {
  const { district, block, village } = req.query;
  try {
    const where = {};
    if (district) where.district = district;
    if (block) where.block = block;
    if (village) where.village = village;

    const complaints = await Complaint.findAll({ where });
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateComplaintStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const [updated] = await Complaint.update({ status }, { where: { id } });
    if (!updated) return res.status(404).json({ message: 'Complaint not found' });
    res.json({ message: 'Status updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
