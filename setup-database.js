const mysql = require('mysql2/promise');
require('dotenv').config();

async function setupDatabase() {
  let connection;
  
  try {
    // Connect to MySQL (XAMPP default)
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'store_rating_platform'
    });

    console.log('✅ Connected to MySQL database successfully!');

    // Create tables
    await createTables(connection);
    
    // Insert default admin user
    await createDefaultAdmin(connection);
    
    console.log('✅ Database setup completed successfully!');
    console.log('\n📋 Default Admin Credentials:');
    console.log('   Email: admin@system.com');
    console.log('   Password: admin123');
    console.log('\n🚀 You can now start your application!');

  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    console.log('\n💡 Troubleshooting tips:');
    console.log('   1. Make sure XAMPP MySQL service is running');
    console.log('   2. Check if database "store_rating_platform" exists');
    console.log('   3. Verify your .env file configuration');
    console.log('   4. Ensure MySQL is accessible on localhost:3306');
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

async function createTables(connection) {
  const tables = [
    `CREATE TABLE IF NOT EXISTS users (
      id INT PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(60) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      address VARCHAR(400) NOT NULL,
      role ENUM('system_admin', 'store_owner', 'normal_user') DEFAULT 'normal_user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CHECK (LENGTH(name) >= 20 AND LENGTH(name) <= 60),
      CHECK (LENGTH(address) <= 400)
    )`,
    
    `CREATE TABLE IF NOT EXISTS stores (
      id INT PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      address VARCHAR(400) NOT NULL,
      owner_id INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
      CHECK (LENGTH(address) <= 400)
    )`,
    
    `CREATE TABLE IF NOT EXISTS ratings (
      id INT PRIMARY KEY AUTO_INCREMENT,
      user_id INT NOT NULL,
      store_id INT NOT NULL,
      rating INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
      UNIQUE KEY unique_user_store_rating (user_id, store_id),
      CHECK (rating >= 1 AND rating <= 5)
    )`
  ];

  for (const table of tables) {
    await connection.execute(table);
    console.log('✅ Table created/verified');
  }
}

async function createDefaultAdmin(connection) {
  try {
    // Check if admin already exists
    const [rows] = await connection.execute(
      'SELECT id FROM users WHERE email = ?',
      ['admin@system.com']
    );

    if (rows.length === 0) {
      // Create default admin user
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      await connection.execute(
        'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
        ['System Administrator User', 'admin@system.com', hashedPassword, 'System Address', 'system_admin']
      );
      
      console.log('✅ Default admin user created');
    } else {
      console.log('✅ Admin user already exists');
    }
  } catch (error) {
    console.log('⚠️  Could not create admin user:', error.message);
  }
}

// Run setup if this file is executed directly
if (require.main === module) {
  setupDatabase();
}

module.exports = { setupDatabase };
