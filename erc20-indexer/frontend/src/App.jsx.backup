import { useEffect, useState } from 'react'
import { useAccount } from 'wagmi'
import { config } from './config'
import './App.css'

function App() {
  const { address, isConnected } = useAccount()
  const [transfers, setTransfers] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (isConnected && address) {
      fetchTransfers(address)
    } else {
      setTransfers([])
      setStats(null)
    }
  }, [address, isConnected])

  const fetchTransfers = async (addr) => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`${config.apiUrl}/api/transfers/${addr}`)
      const data = await response.json()
      
      if (data.success) {
        setTransfers(data.transfers)
        setStats(data.stats)
      } else {
        setError(data.error)
      }
    } catch (err) {
      setError('Failed to fetch transfers: ' + err.message)
      console.error('Fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatAddress = (addr) => {
    if (!addr) return ''
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  const formatValue = (value) => {
    try {
      const num = BigInt(value) / BigInt(10 ** 18)
      return num.toString()
    } catch {
      return '0'
    }
  }

  const formatDate = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getExplorerUrl = (txHash) => {
    return `https://sepolia.etherscan.io/tx/${txHash}`
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>🔍 ERC20 Transfer Indexer</h1>
          <appkit-button />
        </div>
      </header>

      <main className="main">
        {!isConnected && (
          <div className="welcome">
            <div className="welcome-content">
              <h2>👋 Welcome!</h2>
              <p>Connect your wallet to view your ERC20 transfer history</p>
              <div className="welcome-icon">🔗</div>
            </div>
          </div>
        )}

        {isConnected && (
          <div className="content">
            <div className="info-card">
              <div className="info-header">
                <h3>📍 Your Address</h3>
                <code className="address-code">{formatAddress(address)}</code>
              </div>
              
              {stats && (
                <div className="stats-grid">
                  <div className="stat-item">
                    <span className="stat-label">📤 Sent</span>
                    <span className="stat-value">{stats.sent_count}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">📥 Received</span>
                    <span className="stat-value">{stats.received_count}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">📊 Total</span>
                    <span className="stat-value">{transfers.length}</span>
                  </div>
                </div>
              )}
            </div>

            {loading && (
              <div className="loading">
                <div className="spinner"></div>
                <p>Loading transfers...</p>
              </div>
            )}

            {error && (
              <div className="error-card">
                <p>❌ {error}</p>
              </div>
            )}

            {!loading && !error && transfers.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <h3>No transfers found</h3>
                <p>Make some transfers to see them here!</p>
                <p className="hint">Token: {formatAddress(config.tokenAddress)}</p>
              </div>
            )}

            {!loading && !error && transfers.length > 0 && (
              <div className="transfers-section">
                <h2>📜 Transfer History</h2>
                <div className="table-wrapper">
                  <table className="transfers-table">
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>From</th>
                        <th>To</th>
                        <th>Amount</th>
                        <th>Block</th>
                        <th>Time</th>
                        <th>Transaction</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transfers.map((transfer) => (
                        <tr key={transfer.id}>
                          <td>
                            {transfer.type === 'sent' ? (
                              <span className="badge badge-sent">📤 Sent</span>
                            ) : (
                              <span className="badge badge-received">📥 Received</span>
                            )}
                          </td>
                          <td>
                            <code className={transfer.from_address === address.toLowerCase() ? 'highlight' : ''}>
                              {formatAddress(transfer.from_address)}
                            </code>
                          </td>
                          <td>
                            <code className={transfer.to_address === address.toLowerCase() ? 'highlight' : ''}>
                              {formatAddress(transfer.to_address)}
                            </code>
                          </td>
                          <td className="amount">
                            {formatValue(transfer.value)} MTK
                          </td>
                          <td className="block">{transfer.block_number}</td>
                          <td className="time">{formatDate(transfer.timestamp)}</td>
                          <td>
                            <a
                              href={getExplorerUrl(transfer.tx_hash)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="tx-link"
                            >
                              {formatAddress(transfer.tx_hash)} ↗
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="footer">
        <p>
          Token Address: <code>{formatAddress(config.tokenAddress)}</code>
        </p>
        <p className="footer-note">
          Powered by Viem • Sepolia Testnet
        </p>
      </footer>
    </div>
  )
}

export default App
