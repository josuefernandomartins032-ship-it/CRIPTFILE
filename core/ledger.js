const crypto = require('crypto');

function getAddress(publicKey) {
  return 'CPTF' + crypto
    .createHash('sha256')
    .update(publicKey)
    .digest('hex')
    .slice(0, 40);
}

function payload(tx) {
  return JSON.stringify({
    from: tx.from,
    to: tx.to,
    amount: tx.amount,
    nonce: tx.nonce,
    publicKey: tx.publicKey
  });
}

class Ledger {
  constructor(owner, supply = 1000000) {
    if (!Number.isSafeInteger(supply) || supply <= 0) {
      throw new Error('Oferta invalida');
    }

    this.totalSupply = supply;
    this.balances = new Map([[owner, supply]]);
    this.nonces = new Map();
    this.blocks = [];

    this.addBlock({
      type: 'GENESIS',
      owner,
      supply
    });
  }

  addBlock(data) {
    const previous = this.blocks.length
      ? this.blocks[this.blocks.length - 1].hash
      : '0';

    const block = {
      index: this.blocks.length,
      timestamp: Date.now(),
      previousHash: previous,
      data
    };

    block.hash = crypto
      .createHash('sha256')
      .update(JSON.stringify(block))
      .digest('hex');

    this.blocks.push(block);
  }

  transfer(tx) {
    if (!tx || typeof tx !== 'object') {
      throw new Error('Transacao invalida');
    }

    if (
      !Number.isSafeInteger(tx.amount) ||
      tx.amount <= 0 ||
      !Number.isSafeInteger(tx.nonce) ||
      typeof tx.from !== 'string' ||
      typeof tx.to !== 'string' ||
      !tx.to.startsWith('CPTF')
    ) {
      throw new Error('Dados invalidos');
    }

    if (getAddress(tx.publicKey) !== tx.from) {
      throw new Error('Endereco do remetente invalido');
    }

    let validSignature = false;

    try {
      validSignature = crypto.verify(
        null,
        Buffer.from(payload(tx)),
        crypto.createPublicKey(tx.publicKey),
        Buffer.from(tx.signature, 'hex')
      );
    } catch {
      throw new Error('Assinatura invalida');
    }

    if (!validSignature) {
      throw new Error('Assinatura invalida');
    }

    const expectedNonce = this.nonces.get(tx.from) || 0;

    if (tx.nonce !== expectedNonce) {
      throw new Error('Nonce invalido ou transacao repetida');
    }

    const balance = this.balances.get(tx.from) || 0;

    if (balance < tx.amount) {
      throw new Error('Saldo insuficiente');
    }

    this.balances.set(tx.from, balance - tx.amount);

    this.balances.set(
      tx.to,
      (this.balances.get(tx.to) || 0) + tx.amount
    );

    this.nonces.set(tx.from, expectedNonce + 1);

    this.addBlock({
      type: 'TRANSFER',
      transaction: tx
    });

    return true;
  }

  getBalance(address) {
    return this.balances.get(address) || 0;
  }

  getTotalBalance() {
    return [...this.balances.values()]
      .reduce((sum, value) => sum + value, 0);
  }

  verifyChain() {
    for (let i = 0; i < this.blocks.length; i++) {
      const block = this.blocks[i];
      const previous = i === 0
        ? '0'
        : this.blocks[i - 1].hash;

      const copy = {
        index: block.index,
        timestamp: block.timestamp,
        previousHash: block.previousHash,
        data: block.data
      };

      const hash = crypto
        .createHash('sha256')
        .update(JSON.stringify(copy))
        .digest('hex');

      if (
        block.previousHash !== previous ||
        block.hash !== hash
      ) {
        return false;
      }
    }

    return true;
  }
}

module.exports = { Ledger };
