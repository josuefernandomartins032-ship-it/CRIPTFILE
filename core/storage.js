const fs = require('fs');
const path = require('path');
const { Ledger } = require('./ledger');

const FILE = path.join(__dirname, '../data/ledger.json');

function saveLedger(ledger) {
  const snapshot = {
    version: 1,
    totalSupply: ledger.totalSupply,
    balances: Object.fromEntries(ledger.balances),
    nonces: Object.fromEntries(ledger.nonces),
    blocks: ledger.blocks
  };

  const temp = FILE + '.tmp';

  fs.writeFileSync(
    temp,
    JSON.stringify(snapshot, null, 2),
    { mode: 0o600 }
  );

  fs.renameSync(temp, FILE);
}

function loadLedger() {
  if (!fs.existsSync(FILE)) return null;

  const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));

  if (data.version !== 1) {
    throw new Error('Versao de dados invalida');
  }

  const ledger = Object.create(Ledger.prototype);

  ledger.totalSupply = data.totalSupply;
  ledger.balances = new Map(Object.entries(data.balances));
  ledger.nonces = new Map(
    Object.entries(data.nonces).map(([key, value]) => [
      key, value
    ])
  );
  ledger.blocks = data.blocks;

  if (!ledger.verifyChain()) {
    throw new Error('Historico corrompido');
  }

  const total = ledger.getTotalBalance();

  if (total !== ledger.totalSupply) {
    throw new Error('Oferta inconsistente');
  }

  for (const balance of ledger.balances.values()) {
    if (!Number.isSafeInteger(balance) || balance < 0) {
      throw new Error('Saldo invalido');
    }
  }

  return ledger;
}

module.exports = { saveLedger, loadLedger };
