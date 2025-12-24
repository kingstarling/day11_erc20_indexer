const fs = require('fs');

let content = fs.readFileSync('server.js', 'utf8');

// 找到并替换路由处理逻辑
const oldRoute = /app\.get\('\/api\/transfers\/:address'[\s\S]*?}\);/;

const newRoute = `app.get('/api/transfers/:address', (req, res) => {
  try {
    const address = req.params.address;
    const transfers = getTransfersByAddress(address);
    
    const normalizedAddress = address.toLowerCase();
    const sent = transfers.filter(t => t.from.toLowerCase() === normalizedAddress);
    const received = transfers.filter(t => t.to.toLowerCase() === normalizedAddress);
    
    res.json({
      address,
      totalTransfers: transfers.length,
      sent,
      received
    });
  } catch (error) {
    console.error('Error fetching transfers:', error);
    res.status(500).json({ error: 'Failed to fetch transfers' });
  }
});`;

content = content.replace(oldRoute, newRoute);

fs.writeFileSync('server.js', content);
console.log('✅ 已修复 API 路由');
