/**
 * Production entry: ensures dist exists before requiring main (clearer than MODULE_NOT_FOUND).
 */
const fs = require('fs');
const path = require('path');

const mainJs = path.join(__dirname, 'dist', 'main.js');
if (!fs.existsSync(mainJs)) {
  console.error('');
  console.error('  Backend build output not found: dist/main.js');
  console.error('  From the backend folder run:  npm run build');
  console.error('  Then:                          npm start');
  console.error('  For development use:           npm run dev');
  console.error('');
  process.exit(1);
}

require(mainJs);
