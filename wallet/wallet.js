const crypto = require('crypto');
const fs = require('fs');

function createWallet() {
  const { publicKey, privateKey } =
    crypto.generateKeyPairSync('ed25519');

  const publicPEM = publicKey.export({
    type: 'spki',
    format: 'pem'
  });

  const privatePEM = privateKey.export({
    type: 'pkcs8',
    format: 'pem'
  });

  const address = crypto
    .createHash('sha256')
    .update(publicPEM)
    .digest('hex')
    .slice(0, 40);

  const wallet = {
    address: 'CPTF' + address,
    publicKey: publicPEM,
    privateKey: privatePEM
  };

  fs.writeFileSync(
    'wallet.json',
    JSON.stringify(wallet, null, 2),
    { mode: 0o600, flag: 'wx' }
  );

  return wallet;
}

function signTransaction(wallet, transaction) {
  const key = crypto.createPrivateKey(wallet.privateKey);

  return crypto.sign(
    null,
    Buffer.from(JSON.stringify(transaction)),
    key
  ).toString('hex');
}

function verifyTransaction(wallet, transaction, signature) {
  const key = crypto.createPublicKey(wallet.publicKey);

  return crypto.verify(
    null,
    Buffer.from(JSON.stringify(transaction)),
    key,
    Buffer.from(signature, 'hex')
  );
}

module.exports = {
  createWallet,
  signTransaction,
  verifyTransaction
};
