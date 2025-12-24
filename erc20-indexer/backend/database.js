const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'transfers.db');
const db = new Database(dbPath);

function initDatabase() {
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS transfers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transaction_hash TEXT NOT NULL UNIQUE,
      block_number INTEGER NOT NULL,
      block_timestamp INTEGER NOT NULL,
      from_address TEXT NOT NULL,
      to_address TEXT NOT NULL,
      value TEXT NOT NULL,
      token_address TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;

  const createIndexSQL = `
    CREATE INDEX IF NOT EXISTS idx_from ON transfers(from_address);
    CREATE INDEX IF NOT EXISTS idx_to ON transfers(to_address);
    CREATE INDEX IF NOT EXISTS idx_block ON transfers(block_number);
  `;

  db.exec(createTableSQL);
  db.exec(createIndexSQL);
  console.log('✅ Database initialized');
}

function insertTransfer(transfer) {
  const stmt = db.prepare(`
    INSERT OR IGNORE INTO transfers 
    (transaction_hash, block_number, block_timestamp, from_address, to_address, value, token_address)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    transfer.transactionHash,
    transfer.blockNumber,
    transfer.timestamp,
    transfer.from.toLowerCase(),
    transfer.to.toLowerCase(),
    transfer.value,
    transfer.tokenAddress.toLowerCase()
  );

  return result.changes > 0;
}

function getTransfersByAddress(address) {
  const normalizedAddress = address.toLowerCase();
  
  const stmt = db.prepare(`
    SELECT 
      transaction_hash as transactionHash,
      block_number as blockNumber,
      block_timestamp as timestamp,
      from_address as "from",
      to_address as "to",
      value,
      token_address as tokenAddress
    FROM transfers
    WHERE LOWER(from_address) = ? OR LOWER(to_address) = ?
    ORDER BY block_number DESC, id DESC
  `);

  return stmt.all(normalizedAddress, normalizedAddress);
}

function getTotalTransfers() {
  const stmt = db.prepare('SELECT COUNT(*) as count FROM transfers');
  return stmt.get().count;
}

function getLatestBlock() {
  const stmt = db.prepare('SELECT MAX(block_number) as block FROM transfers');
  const result = stmt.get();
  return result.block || 0;
}

module.exports = {
  initDatabase,
  insertTransfer,
  getTransfersByAddress,
  getTotalTransfers,
  getLatestBlock,
  db
};
