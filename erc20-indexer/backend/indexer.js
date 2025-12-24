const { ethers } = require('ethers');
const { insertTransfer, getLatestBlock } = require('./database');

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const TOKEN_ADDRESS = process.env.TOKEN_ADDRESS;

// ERC20 Transfer 事件签名
const TRANSFER_EVENT = 'Transfer(address,address,uint256)';
const TRANSFER_TOPIC = ethers.id(TRANSFER_EVENT);

// 配置参数
const BLOCKS_TO_SCAN = 5000;  // 扫描最近 5000 个区块
const BATCH_SIZE = 10;         // 每批查询 10 个区块
const DELAY_MS = 200;          // 每次请求延迟 200ms，防止 API 限流

async function indexTransfers() {
  try {
    console.log('🔍 Starting indexer...');
    console.log('📍 Token Address:', TOKEN_ADDRESS.toLowerCase());

    const currentBlock = await provider.getBlockNumber();
    const latestIndexedBlock = getLatestBlock();
    
    const startBlock = latestIndexedBlock > 0 
      ? latestIndexedBlock + 1 
      : currentBlock - BLOCKS_TO_SCAN;
    
    const endBlock = currentBlock;

    if (startBlock > endBlock) {
      console.log('✅ No new blocks to index');
      return;
    }

    console.log(`📊 Indexing from block ${startBlock} to ${endBlock}`);
    console.log(`⏱️  Estimated time: ~${Math.ceil((endBlock - startBlock) / BATCH_SIZE * DELAY_MS / 1000)} seconds`);

    let totalTransfers = 0;

    for (let i = startBlock; i <= endBlock; i += BATCH_SIZE) {
      const fromBlock = i;
      const toBlock = Math.min(i + BATCH_SIZE - 1, endBlock);

      console.log(`📥 Fetching logs from ${fromBlock} to ${toBlock}...`);

      try {
        const logs = await provider.getLogs({
          address: TOKEN_ADDRESS,
          topics: [TRANSFER_TOPIC],
          fromBlock,
          toBlock
        });

        // ⭐ 添加延迟，防止 API 限流
        await new Promise(resolve => setTimeout(resolve, DELAY_MS));

        if (logs.length > 0) {
          console.log(`📝 Found ${logs.length} transfers in this batch`);

          for (const log of logs) {
            const block = await provider.getBlock(log.blockNumber);
            
            const transfer = {
              transactionHash: log.transactionHash,
              blockNumber: log.blockNumber,
              timestamp: block.timestamp,
              from: '0x' + log.topics[1].slice(26),
              to: '0x' + log.topics[2].slice(26),
              value: ethers.toBigInt(log.data).toString(),
              tokenAddress: log.address
            };

            if (insertTransfer(transfer)) {
              totalTransfers++;
            }
          }
        }
      } catch (batchError) {
        console.error(`❌ Error fetching batch ${fromBlock}-${toBlock}:`, batchError.message);
        // 如果遇到限流，等待更长时间后继续
        if (batchError.message.includes('429') || batchError.message.includes('compute units')) {
          console.log('⏸️  Rate limited, waiting 5 seconds...');
          await new Promise(resolve => setTimeout(resolve, 5000));
        }
      }
    }

    if (totalTransfers > 0) {
      console.log(`✅ Indexed ${totalTransfers} transfers`);
    } else {
      console.log('✅ No new transfers found');
    }

    console.log(`🎉 Indexing complete! Total: ${totalTransfers} transfers`);

  } catch (error) {
    console.error('❌ Indexing error:', error.message);
  }
}

function startIndexer() {
  console.log('🚀 Indexer service started');
  console.log(`📊 Configuration:`);
  console.log(`   - Blocks to scan: ${BLOCKS_TO_SCAN}`);
  console.log(`   - Batch size: ${BATCH_SIZE}`);
  console.log(`   - Delay per request: ${DELAY_MS}ms`);
  
  indexTransfers();
  
  // 每 60 秒检查一次新区块
  setInterval(indexTransfers, 60000);
}

module.exports = { startIndexer };
