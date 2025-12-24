const fs = require('fs');

let content = fs.readFileSync('database.js', 'utf8');

// 替换 WHERE 子句
content = content.replace(
  'WHERE from_address = ? OR to_address = ?',
  'WHERE LOWER(from_address) = ? OR LOWER(to_address) = ?'
);

fs.writeFileSync('database.js', content);
console.log('✅ 已修复 SQL 查询');
