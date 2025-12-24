const fs = require('fs');

let content = fs.readFileSync('server.js', 'utf8');

// 找到新添加的路由
const routePattern = /\/\/ Get all transfers \(without address filter\)[\s\S]*?app\.get\('\/api\/transfers',[\s\S]*?\}\);/;

if (!routePattern.test(content)) {
  console.log('❌ 未找到路由');
  process.exit(1);
}

// 正确的路由实现
const correctRoute = `// Get all transfers (without address filter)
app.get('/api/transfers', (req, res) => {
  try {
    const transfers = db.prepare(\`
      SELECT 
        transaction_hash as transactionHash,
        block_number as blockNumber,
        block_timestamp as timestamp,
        from_address as "from",
        to_address as "to",
        value,
        token_address as tokenAddress
      FROM transfers 
      ORDER BY block_timestamp DESC
      LIMIT 100
    \`).all();
    
    console.log(\`\${new Date().toISOString()} - GET /api/transfers - 返回 \${transfers.length} 条记录\`);
    
    res.json(transfers);
  } catch (error) {
    console.error('❌ Database error:', error);
    console.error('Stack:', error.stack);
    res.status(500).json({ 
      error: 'Database error',
      message: error.message 
    });
  }
});`;

// 替换
content = content.replace(routePattern, correctRoute);

fs.writeFileSync('server.js', content);
console.log('✅ 已修复路由');
