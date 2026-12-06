const fs = require('fs');
const crypto = require('crypto');

const { Ledger } = require('./core/ledger');

const { signTransaction } = require('./wallet/wallet');

const wallet = JSON.parse(
  fs.readFileSync('wallet.json', 'utf8')
);

const destination = 'CPTF' + crypto
  .createHash('sha256')
  .update('DESTINO CRIPTFILE')
  .digest('hex')
  .slice(0, 40);

const network = new Ledger(wallet.address, 1000000);

console.log('\n=== CRIPTFILE LEDGER ===');

console.log('Oferta:', network.totalSupply);
console.log('Saldo inicial:', network.getBalance(wallet.address));

const transaction = {
  from: wallet.address,
  to: destination,
  amount: 25,
  nonce: 0,
  publicKey: wallet.publicKey
};

transaction.signature = signTransaction(wallet, transaction);

network.transfer(transaction);

console.log('\n=== TRANSFERENCIA ===');
console.log('Enviado: 25 CPTF');
console.log('Remetente:', wallet.address);
console.log('Destinatario:', destination);

console.log('\n=== SALDOS ===');
console.log('Carteira principal:', network.getBalance(wallet.address));
console.log('Carteira destino:', network.getBalance(destination));

console.log('\n=== SEGURANCA ===');

try {
  network.transfer(transaction);
  console.log('ERRO: transacao repetida aceita');
} catch (error) {
  console.log('Repeticao bloqueada:', error.message);
}

console.log('\n=== VALIDACAO ===');
console.log('Blocos:', network.blocks.length);
console.log('Blockchain valida:', network.verifyChain());
console.log('Oferta conservada:', network.getTotalBalance());
