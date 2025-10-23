const db = require('../config/db');

const createTables = async () => {
  try {
    console.log('🔄 Creating database tables...');

    // Create users table
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        surname VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        is_admin BOOLEAN DEFAULT false,
        email_verified BOOLEAN DEFAULT false,
        email_verification_token VARCHAR(255),
        reset_password_code VARCHAR(6),
        reset_password_code_expires TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Users table created/verified');

    // Create projects table
    await db.query(`
      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        admin_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        start_date DATE,
        end_date DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Projects table created/verified');

    await db.query(`
      ALTER TABLE projects
        ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id) ON DELETE SET NULL
    `);
    await db.query(`
      ALTER TABLE projects
        ADD COLUMN IF NOT EXISTS start_date DATE
    `);
    await db.query(`
      ALTER TABLE projects
        ADD COLUMN IF NOT EXISTS end_date DATE
    `);
    console.log('🔄 Projects table columns aligned');

    // Create tasks table
    await db.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(50) DEFAULT 'pending',
        is_completed BOOLEAN DEFAULT false,
        admin_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
        start_date DATE,
        end_date DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Tasks table created/verified');

    await db.query(`
      ALTER TABLE tasks
        ADD COLUMN IF NOT EXISTS admin_id INTEGER REFERENCES users(id) ON DELETE SET NULL
    `);
    await db.query(`
      ALTER TABLE tasks
        ADD COLUMN IF NOT EXISTS start_date DATE
    `);
    await db.query(`
      ALTER TABLE tasks
        ADD COLUMN IF NOT EXISTS end_date DATE
    `);
    console.log('🔄 Tasks table columns aligned');

    // Create project_users pivot table
    await db.query(`
      CREATE TABLE IF NOT EXISTS project_users (
        project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (project_id, user_id)
      )
    `);
    console.log('✅ Project_users table created/verified');

    console.log('🎉 All tables created successfully!');
    
    // Create indexes for better performance
    await db.query('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_projects_admin_id ON projects(admin_id)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON tasks(project_id)');
    
    console.log('✅ Database indexes created');

  } catch (error) {
    console.error('❌ Error creating tables:', error);
    process.exit(1);
  } finally {
    await db.pool.end();
  }
};

createTables(); 