import { createAppKit } from '@reown/appkit/react'
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi'
import { sepolia } from '@reown/appkit/networks'
import { QueryClient } from '@tanstack/react-query'
import { config } from './config'

export const queryClient = new QueryClient()

export const networks = [sepolia]

export const wagmiAdapter = new WagmiAdapter({
  networks,
  projectId: config.projectId
})

createAppKit({
  adapters: [wagmiAdapter],
  networks,
  projectId: config.projectId,
  metadata: {
    name: 'ERC20 Transfer Indexer',
    description: 'View your ERC20 transfer history',
    url: 'http://localhost:5173',
    icons: ['https://avatars.githubusercontent.com/u/37784886']
  },
  features: {
    analytics: false
  }
})

export const wagmiConfig = wagmiAdapter.wagmiConfig
