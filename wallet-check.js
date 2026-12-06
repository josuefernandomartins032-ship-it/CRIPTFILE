const fs = require('fs');

const {
  signTransaction,
  verifyTransaction
} = require('./wallet/wallet');

const wallet = JSON.parse(
  fs.readFileSync('wallet.json', 'utf8')
);

const transaction = {
  from: wallet.address,
  to: 'CPTF_DESTINO',
  amount: 10
};

const signature = signTransaction(wallet, transaction);

const modified = {
  ...transaction,
  amount: 1000
};

console.log('=== CRIPTFILE SECURITY TEST ===');

console.log(
  'Transacao original:',
  verifyTransaction(wallet, transaction, signature)
);

console.log(
  'Transacao modificada:',
  verifyTransaction(wallet, modified, signature)
);
