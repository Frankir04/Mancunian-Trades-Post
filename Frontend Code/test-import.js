// Simple test to check if Button can be imported
const path = require('path');
const fs = require('fs');

// Check if the Button component exists and can be imported
const buttonPath = path.join(__dirname, 'src', 'components', 'ui', 'button.tsx');
const indexPath = path.join(__dirname, 'src', 'components', 'ui', 'index.ts');

console.log('Button file exists:', fs.existsSync(buttonPath));
console.log('Index file exists:', fs.existsSync(indexPath));

if (fs.existsSync(buttonPath)) {
  const buttonContent = fs.readFileSync(buttonPath, 'utf8');
  console.log('Button exports:', buttonContent.includes('export default') ? 'Has default export' : 'No default export');
  console.log('Button named exports:', buttonContent.includes('export const') || buttonContent.includes('export function') ? 'Has named exports' : 'No named exports');
}

if (fs.existsSync(indexPath)) {
  const indexContent = fs.readFileSync(indexPath, 'utf8');
  console.log('Index re-exports Button:', indexContent.includes('Button') ? 'Yes' : 'No');
}