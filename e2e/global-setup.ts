import { execSync } from 'child_process';
import { unlinkSync, existsSync } from 'fs';
import path from 'path';

export default async function globalSetup() {
  console.log('Setting up E2E test database...');
  
  // Delete e2e database if it exists
  const dbPath = path.join(process.cwd(), 'data', 'e2e.db');
  if (existsSync(dbPath)) {
    unlinkSync(dbPath);
    console.log('Deleted existing e2e.db');
  }
  
  // Run seed script with TO_DB_PATH=data/e2e.db
  console.log('Seeding e2e database...');
  execSync('uv run python -m backend.app.seed', {
    env: {
      ...process.env,
      TO_DB_PATH: 'data/e2e.db',
    },
    stdio: 'inherit',
  });
  
  console.log('E2E test database ready!');
}
