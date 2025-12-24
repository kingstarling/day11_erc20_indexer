const fs = require('fs');

let content = fs.readFileSync('server.js', 'utf8');

// 检查是否已经有这个路由
if (content.includes("app.get('/api/transfers',")) {
  console.log('✅ 路由已存在，跳过添加');
  process.exit(0);
}

// 新路由代码
const newRoute = `
// Get all transfers (without address filter)
app.get('/api/transfers', (req, res) => {
  try {
    const transfers = db.prepare(\`
      SELECT * FROM transfers 
      ORDER BY block_timestamp DESC
      LIMIT 100
    \`).all();
    
    console.log(\`\${new Date().toISOString()} - GET /api/transfers - 返回 \${transfers.length} 条记录\`);
    
    res.json(transfers);
  } catch (error) {
    console.error('❌ Database error:', error);
    res.status(500).json({ error: 'Database error' });
  }
});
`;

// 在 app.get('/api/transfers/:address' 之前插入
const targetLine = "app.get('/api/transfers/:address'";
const targetIndex = content.indexOf(targetLine);

if (targetIndex === -1) {
  console.log('❌ 未找到目标路由');
  process.exit(1);
}

// 插入新路由
content = content.slice(0, targetIndex) + newRoute + '\n' + content.slice(targetIndex);

fs.writeFileSync('server.js', content);
console.log('✅ 已添加 /api/transfers 路由');
