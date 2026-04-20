const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const copyRecursiveSync = (src, dest) => {
  if (fs.existsSync(src)) {
    if (fs.statSync(src).isDirectory()) {
      if (path.basename(src) === 'node_modules' || path.basename(src) === '.git' || path.basename(src) === 'dist') return;
      fs.mkdirSync(dest, { recursive: true });
      fs.readdirSync(src).forEach((child) => {
        copyRecursiveSync(path.join(src, child), path.join(dest, child));
      });
    } else {
      fs.copyFileSync(src, dest);
    }
  }
};

try {
  console.log('Copying backend into workspace...');
  copyRecursiveSync('C:\\Users\\DELL\\OneDrive\\Desktop\\Smart_Study_Backend', './Smart_Study_Backend');
  
  console.log('Copying frontend into workspace...');
  copyRecursiveSync('C:\\Users\\DELL\\OneDrive\\Desktop\\Smart_Study_Frontend', './Smart_Study_Frontend');

  console.log('Writing .gitignore...');
  fs.writeFileSync('.gitignore', 'node_modules\n.env\ndist\nbuild\n.DS_Store\n');

  console.log('Initializing git repository...');
  execSync('git init', { stdio: 'inherit' });
  
  console.log('Adding files...');
  execSync('git add .', { stdio: 'inherit' });

  console.log('Committing files...');
  execSync('git commit -m "Initial commit for Smart Study Platform"', { stdio: 'inherit' });

  console.log('Setting remote...');
  try {
    execSync('git remote remove origin', { stdio: 'ignore' });
  } catch (e) {} // ignore if origin doesn't exist
  execSync('git remote add origin https://github.com/mohammedumarhaseeb/smart-study-platform.git', { stdio: 'inherit' });
  execSync('git branch -M main', { stdio: 'inherit' });

  console.log('SUCCESS! Ready to push.');
} catch (error) {
  console.error('An error occurred:', error.message);
}
