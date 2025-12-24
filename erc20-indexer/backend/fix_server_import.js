const fs = require('fs');

let content = fs.readFileSync('server.js', 'utf8');

// 修改导入语句
content = content.replace(
  "const { initDatabase, getTransfersByAddress, getTotalTransfers } = require('./database');",
  "const { initDatabase, getTransfersByAddress, getTotalTransfers, db } = require('./database');"
);

fs.writeFileSync('server.js', content);
console.log('✅ 已修改 server.js 导入');
