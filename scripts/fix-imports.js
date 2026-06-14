const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.tsx') || file.endsWith('.ts')) {
        results.push(file);
      }
    }
  });
  return results;
}

// Fix in components and contexts
['./src/components', './src/contexts'].forEach(dir => {
  const files = walk(dir);
  files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;
    
    // Replace imports like: from '../../lib/api' -> from '@/lib/api'
    const newContent = content.replace(/from\s+['"](?:\.\.\/)+((?:lib|contexts|components|constants)\/[^'"]+)['"]/g, (match, p1) => {
      changed = true;
      return `from '@/${p1}'`;
    });
    
    if (changed) {
      fs.writeFileSync(file, newContent, 'utf8');
      console.log('Fixed imports in', file);
    }
  });
});
