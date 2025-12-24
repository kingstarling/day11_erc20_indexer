const fs = require('fs');

let content = fs.readFileSync('database.js', 'utf8');

// 找到 module.exports
const oldExport = `module.exports = {
  initDatabase,
  insertTransfer,
  getTransfersByAddress,
  getTotalTransfers,
  getLatestBlock
};`;

const newExport = `module.exports = {
  initDatabase,
  insertTransfer,
  getTransfersByAddress,
  getTotalTransfers,
  getLatestBlock,
  db
};`;

content = content.replace(oldExport, newExport);

fs.writeFileSync('database.js', content);
console.log('✅ 已添加 db 到导出');
