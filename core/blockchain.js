const crypto = require('crypto');

const CONFIG = {
  name: 'CRIPTFILE',
  symbol: 'CPTF',
  maxSupply: 1000000
};

class Block {
  constructor(index, previousHash, data) {
    this.index = index;
    this.timestamp = Date.now();
    this.previousHash = previousHash;
    this.data = data;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return crypto.createHash('sha256')
      .update(JSON.stringify({
        index: this.index,
        timestamp: this.timestamp,
        previousHash: this.previousHash,
        data: this.data,
        nonce: this.nonce
      }))
      .digest('hex');
  }

  mine(difficulty = 3) {
    while (!this.hash.startsWith('0'.repeat(difficulty))) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }
}

class Blockchain {
  constructor() {
    this.chain = [
      new Block(0, '0', {
        message: 'Genesis Block - CRIPTFILE'
      })
    ];
    this.pendingTransactions = [];
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addTransaction(transaction) {
    if (!transaction.from || !transaction.to ||
        !Number.isFinite(transaction.amount) ||
        transaction.amount <= 0) {
      throw new Error('Transacao invalida');
    }
    this.pendingTransactions.push(transaction);
  }

  minePendingTransactions() {
    if (!this.pendingTransactions.length) {
      throw new Error('Sem transacoes');
    }

    const block = new Block(
      this.chain.length,
      this.getLatestBlock().hash,
      this.pendingTransactions
    );

    block.mine(3);
    this.chain.push(block);
    this.pendingTransactions = [];

    return block;
  }

  isValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const current = this.chain[i];
      const previous = this.chain[i - 1];

      if (current.hash !== current.calculateHash()) return false;
      if (current.previousHash !== previous.hash) return false;
    }
    return true;
  }
}

module.exports = { Blockchain, CONFIG };
