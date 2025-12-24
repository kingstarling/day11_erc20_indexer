const express = require('express');
const cors = require('cors');
const { 
  getTransfersByAddress, 
  getTotalTransfers,
  getRecentTransfers 
} = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok',
    totalTransfers: getTotalTransfers()
  });
});

app.get('/api/transfers/:address', (req, res) => {
  try {
    const address = req.params.address;
    let transfers = getTransfersByAddress(address);
    
    console.log('📊 Raw transfers:', transfers);
    console.log('📊 Type:', typeof transfers);
    console.log('📊 Is Array:', Array.isArray(transfers));
    
    // 确保返回数组
    if (!transfers || !Array.isArray(transfers)) {
      console.log('⚠️ getTransfersByAddress 没有返回数组');
      transfers = [];
    }
    
    console.log(`📊 Found ${transfers.length} transfers for ${address}`);
    
    if (transfers.length > 0) {
      console.log('📋 First transfer fields:', Object.keys(transfers[0]));
      console.log('📋 First transfer:', transfers[0]);
    }
    
    const normalizedAddress = address.toLowerCase();
    
    // 安全过滤
    const sent = transfers.filter(t => {
      if (!t) return false;
      const fromAddr = t.from_address || t.from || t.fromAddress;
      return fromAddr && fromAddr.toLowerCase() === normalizedAddress;
    });
    
    const received = transfers.filter(t => {
      if (!t) return false;
      const toAddr = t.to_address || t.to || t.toAddress;
      return toAddr && toAddr.toLowerCase() === normalizedAddress;
    });
    
    console.log(`📤 Sent: ${sent.length}, 📥 Received: ${received.length}`);
    
    const allTransfers = [
      ...sent.map(t => ({ 
        ...t, 
        type: 'sent',
        from_address: t.from_address || t.from || t.fromAddress,
        to_address: t.to_address || t.to || t.toAddress
      })),
      ...received.map(t => ({ 
        ...t, 
        type: 'received',
        from_address: t.from_address || t.from || t.fromAddress,
        to_address: t.to_address || t.to || t.toAddress
      }))
    ].sort((a, b) => (b.block_number || 0) - (a.block_number || 0));
    
    res.json({
      success: true,
      transfers: allTransfers,
      stats: {
        sent_count: sent.length,
        received_count: received.length,
        total_count: allTransfers.length
      }
    });
  } catch (error) {
    console.error('❌ Error fetching transfers:', error);
    console.error('❌ Stack:', error.stack);
    res.status(500).json({ 
      success: false,
      error: error.message
    });
  }
});

app.get('/api/transfers', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const transfers = getRecentTransfers(limit);
    res.json({
      success: true,
      transfers: transfers || []
    });
  } catch (error) {
    console.error('Error fetching recent transfers:', error);
    res.status(500).json({ 
      success: false,
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Total transfers indexed: ${getTotalTransfers()}`);
});
