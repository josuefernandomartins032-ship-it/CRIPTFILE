const { Blockchain, CONFIG } = require('./core/blockchain');

const network = new Blockchain();

network.addTransaction({
  from: 'WALLET_A',
  to: 'WALLET_B',
  amount: 10
});

const block = network.minePendingTransactions();

console.log('\n=== CRIPTFILE NETWORK ===');
console.log('Nome:', CONFIG.name);
console.log('Moeda:', CONFIG.symbol);
console.log('Oferta planejada:', CONFIG.maxSupply);
console.log('Bloco:', block.index);
console.log('Hash:', block.hash);
console.log('Integridade:', network.isValid() ? 'VALIDA' : 'INVALIDA');
