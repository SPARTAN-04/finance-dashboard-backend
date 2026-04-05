require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Transaction = require('./models/Transaction');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for Seeding');
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

const importData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Transaction.deleteMany();
    await User.deleteMany();

    // --- Create 10 Users ---
    const usersData = [
      // 2 Admins
      { name: 'Admin One', email: 'admin1@finance.com', password: 'password123', role: 'Admin' },
      { name: 'Admin Two', email: 'admin2@finance.com', password: 'password123', role: 'Admin' },
      // 4 Analysts
      { name: 'Analyst One', email: 'analyst1@finance.com', password: 'password123', role: 'Analyst' },
      { name: 'Analyst Two', email: 'analyst2@finance.com', password: 'password123', role: 'Analyst' },
      { name: 'Analyst Three', email: 'analyst3@finance.com', password: 'password123', role: 'Analyst' },
      { name: 'Analyst Four', email: 'analyst4@finance.com', password: 'password123', role: 'Analyst' },
      // 4 Viewers
      { name: 'Viewer One', email: 'viewer1@finance.com', password: 'password123', role: 'Viewer' },
      { name: 'Viewer Two', email: 'viewer2@finance.com', password: 'password123', role: 'Viewer' },
      { name: 'Viewer Three', email: 'viewer3@finance.com', password: 'password123', role: 'Viewer' },
      { name: 'Viewer Four', email: 'viewer4@finance.com', password: 'password123', role: 'Viewer' }
    ];

    // Create and save using Model.create (or individual save) to trigger pre-save hooks
    const savedUsers = await Promise.all(usersData.map(u => new User(u).save()));
    console.log('Users Seeding Completed! (10 Users)');

    const adminId = savedUsers[0]._id;
    const admin2Id = savedUsers[1]._id;
    // We will assign some creations to analysts just to distribute them
    const analystId = savedUsers[2]._id;

    // --- Create 50 Transactions ---
    const categories = ['Salary', 'Freelance', 'Rent', 'Utilities', 'Software Subs', 'Food', 'Travel', 'Misc'];
    const transactionsData = [];

    // Base loop: Create 40 "normal" transactions 
    for (let i = 0; i < 40; i++) {
        const type = i % 3 === 0 ? 'Income' : 'Expense';
        const category = type === 'Income' ? (i % 2 === 0 ? 'Salary' : 'Freelance') : categories[Math.floor(Math.random() * (categories.length - 2)) + 2];
        const amount = Math.floor(Math.random() * 5000) + 10;
        
        let date = new Date();
        date.setDate(date.getDate() - Math.floor(Math.random() * 150)); // Spread over 5 months
        
        transactionsData.push({
            amount,
            type,
            category,
            date,
            notes: `Auto-generated note ${i}`,
            createdBy: (i % 5 === 0) ? admin2Id : adminId
        });
    }

    // --- EDGE CASES ---
    
    // 41. Very large amount (Edge case)
    transactionsData.push({
        amount: 999999999.99,
        type: 'Income',
        category: 'Salary',
        date: new Date(),
        notes: 'Gigantic Bonus',
        createdBy: adminId
    });

    // 42. Empty optional fields (notes omitted)
    transactionsData.push({
        amount: 50.50,
        type: 'Expense',
        category: 'Food',
        date: new Date(),
        createdBy: adminId
        // notes missing intentionally
    });

    // 43. Very small amount
    transactionsData.push({
        amount: 0.01,
        type: 'Expense',
        category: 'Misc',
        date: new Date(),
        notes: 'Micro transaction',
        createdBy: adminId
    });

    // 44, 45. Exact Duplicates (to test duplicate inputs)
    transactionsData.push({
        amount: 1234.56,
        type: 'Expense',
        category: 'Software Subs',
        date: new Date('2023-11-01T12:00:00Z'),
        notes: 'Duplicate Entry',
        createdBy: adminId
    });
    transactionsData.push({
        amount: 1234.56,
        type: 'Expense',
        category: 'Software Subs',
        date: new Date('2023-11-01T12:00:00Z'),
        notes: 'Duplicate Entry',
        createdBy: adminId
    });

    // 46-50. Soft Deleted entries
    for (let i = 46; i <= 50; i++) {
        transactionsData.push({
            amount: 500,
            type: 'Expense',
            category: 'Misc',
            date: new Date(),
            notes: `Deleted transaction ${i}`,
            createdBy: adminId,
            isDeleted: true
        });
    }

    // Bulk insert transactions
    await Transaction.insertMany(transactionsData);
    console.log(`Transactions Seeding Completed! (${transactionsData.length} Transactions inserted)`);

    process.exit();
  } catch (error) {
    console.error('Error with seeding:');
    console.error(error.stack);
    process.exit(1);
  }
};

importData();
