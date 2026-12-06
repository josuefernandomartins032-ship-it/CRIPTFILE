const fs = require('fs');
const crypto = require('crypto');

const { Ledger } = require('./core/ledger');
const { saveLedger, loadLedger } = require('./core/storage');
const { signTransaction } = require('./wallet/wallet');

const wallet = JSON.parse(
  fs.readFileSync('wallet.json', 'utf8')
);

const destination = 'CPTF' + crypto
  .createHash('sha256')
  .update('DESTINO CRIPTFILE')
  .digest('hex')
  .slice(0, 40);

const network = loadLedger() ||
  new Ledger(wallet.address, 1000000);

if (!network.balances.has(wallet.address)) {
  throw new Error('Carteira principal sem saldo');
}

const transaction = {
  from: wallet.address,
  to: destination,
  amount: 25,
  nonce: network.nonces.get(wallet.address) || 0,
  publicKey: wallet.publicKey
};

transaction.signature = signTransaction(
  wallet,
  transaction
);

network.transfer(transaction);

saveLedger(network);

console.log('\n=== CRIPTFILE STORAGE ===');
console.log('Transferencia: 25 CPTF');
console.log('Saldo principal:', network.getBalance(wallet.address));
console.log('Saldo destino:', network.getBalance(destination));
console.log('Blocos:', network.blocks.length);
console.log('Integridade:', network.verifyChain());
console.log('Oferta:', network.getTotalBalance());

const restored = loadLedger();

console.log('\n=== RECUPERACAO ===');
console.log('Dados recuperados:', !!restored);
console.log('Blocos recuperados:', restored.blocks.length);
console.log('Saldo recuperado:', restored.getBalance(wallet.address));
console.log('Integridade recuperada:', restored.verifyChain());
