const { sequelize } = require('./config/db');
const User = require('./models/User');
const Project = require('./models/Project');
const Scheme = require('./models/Scheme');

const seed = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log('🔄 Database Reset for Seeding...');

    // 1. Create Super Admin
    await User.create({
      username: 'admin',
      password: 'admin123',
      name: 'State Administrator',
      role: 'ADMIN'
    });

    // 2. Create Sample Employee
    await User.create({
      username: 'employee',
      password: 'emp123',
      name: 'Rakesh Kumar',
      role: 'EMPLOYEE',
      district: 'Patna',
      block: 'Barh',
      village: 'Saksohra'
    });

    // 3. Create Sample Projects
    await Project.bulkCreate([
      { projectId: 'BR-PN-102', name: 'Main Road Repair', department: 'Rural Works', district: 'Patna', block: 'Barh', village: 'Saksohra', startDate: new Date(), status: 'Ongoing', progress: 65 },
      { projectId: 'BR-PN-205', name: 'New School Wing', department: 'Education', district: 'Patna', block: 'Barh', village: 'Saksohra', startDate: new Date(), status: 'Completed', progress: 100 }
    ]);

    // 4. Create Sample Schemes
    await Scheme.bulkCreate([
      { name: 'Kanya Utthan Yojana', benefit: '₹50,000 for Girls', eligibility: 'Bihar Residence', documents: 'Aadhaar, Marksheet' },
      { name: 'Har Ghar Nal Ka Jal', benefit: 'Safe Drinking Water', eligibility: 'All Households', documents: 'Address Proof' }
    ]);

    console.log('✅ Seeding Completed Successfully!');
    process.exit();
  } catch (error) {
    console.error('❌ Seeding Failed:', error);
    process.exit(1);
  }
};

seed();
