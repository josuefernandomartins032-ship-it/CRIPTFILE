const http = require('http');
const fs = require('fs');
const path = require('path');
const { loadLedger } = require('./core/storage');

const HOST = '127.0.0.1';
const PORT = 8787;
const DASHBOARD = path.join(__dirname, 'dashboard', 'index.html');

function getPublicData() {
  const ledger = loadLedger();

  if (!ledger) {
    throw new Error('Ledger ainda não foi criado.');
  }

  const balances = [...ledger.balances.entries()];

  const transactions = ledger.blocks
    .filter(block => block.data?.type === 'TRANSFER')
    .map(block => {
      const tx = block.data.transaction;

      return {
        type: 'Transferência',
        from: tx.from,
        to: tx.to,
        amount: tx.amount,
        nonce: tx.nonce,
        timestamp: block.timestamp,
        status: 'Confirmada'
      };
    });

  return {
    project: 'CRIPTFILE',
    symbol: 'CPTF',
    updatedAt: new Date().toISOString(),
    totalSupply: ledger.totalSupply,
    totalBalance: ledger.getTotalBalance(),
    walletsWithBalance: balances.filter(
      ([address, balance]) => balance > 0
    ).length,
    transactionCount: transactions.length,
    blockCount: ledger.blocks.length,
    integrity: ledger.verifyChain(),
    transactions: transactions.slice(-50).reverse()
  };
}

function send(res, status, contentType, body) {
  res.writeHead(status, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET') {
    return send(res, 405, 'application/json; charset=utf-8',
      JSON.stringify({ error: 'Somente consultas GET são permitidas.' }));
  }

  const url = new URL(req.url, `http://${HOST}:${PORT}`);

  if (url.pathname === '/api/state') {
    try {
      const data = getPublicData();

      return send(res, 200, 'application/json; charset=utf-8',
        JSON.stringify(data));
    } catch (error) {
      return send(res, 500, 'application/json; charset=utf-8',
        JSON.stringify({ error: error.message }));
    }
  }

  if (url.pathname === '/' || url.pathname === '/index.html') {
    try {
      const html = fs.readFileSync(DASHBOARD, 'utf8');
      return send(res, 200, 'text/html; charset=utf-8', html);
    } catch {
      return send(res, 500, 'text/plain; charset=utf-8',
        'Não foi possível abrir o dashboard.');
    }
  }

  return send(res, 404, 'text/plain; charset=utf-8',
    'Página não encontrada.');
});

server.listen(PORT, HOST, () => {
  console.log('CRIPTFILE API iniciada.');
  console.log(`Painel: http://${HOST}:${PORT}`);
  console.log(`API: http://${HOST}:${PORT}/api/state`);
  console.log('Modo: somente leitura');
});
