export const config = {
  // 后端 API 地址
  apiUrl: 'http://localhost:3001',
  
  // ERC20 Token 地址 (Day 10 部署的 MyToken)
  tokenAddress: '0x9eF0aCCe9E5680dE605E43e14b0D63Dd8c234030',
  
  // Reown Project ID (从 https://cloud.reown.com 获取)
  // 临时测试可以用这个
  projectId: '345e23798fb1293f14c5564bd8f42f91',
  
  // 链配置
  chain: {
    id: 11155111,
    name: 'Sepolia',
    network: 'sepolia',
    rpcUrl: 'https://eth-sepolia.g.alchemy.com/v2/8tW3hI74NFTSPa1s17fOs'
  }
};
