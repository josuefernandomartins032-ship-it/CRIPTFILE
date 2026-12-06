const {
  createWallet,
  signTransaction,
  verifyTransaction
} = require('./wallet/wallet');

const wallet = createWallet();

const transaction = {
  from: wallet.address,
  to: 'CPTF_DESTINO_TESTE',
  amount: 10
};

const signature = signTransaction(wallet, transaction);

console.log('\n=== CRIPTFILE WALLET ===');
console.log('Endereço:', wallet.address);
console.log('Assinatura:', signature);
console.log(
  'Assinatura válida:',
  verifyTransaction(wallet, transaction, signature)
);
