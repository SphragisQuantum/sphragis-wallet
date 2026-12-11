# sphragis-wallet

The Sphragis web wallet: your keys are made in your browser and stay there, every payment carries two post-quantum
signatures (ML-DSA-65 and SLH-DSA-SHA2-128s), and 24 words bring both keys back. It runs at
[wallet.sphragis.sbs](https://wallet.sphragis.sbs) for the testnet and
[wallet.mainnet.sphragis.sbs](https://wallet.mainnet.sphragis.sbs) for the mainnet, and inside the desktop wallet
([sphragis.sbs/wallet](https://sphragis.sbs/wallet#desktop)).

- `index.html` and `ui/`: the app. Its scripts are pinned by SHA-256 (`integrity`), so a changed file doesn't load.
- `core/`: accounts, fees, backups, reminders and the signed release check, with no page code in it.
- `chain/`: the same payment, address and rules code as the node ([sphragis-chain](https://github.com/SphragisQuantum/sphragis-chain)).
- `clavis/vendor/`: the post-quantum and hash libraries, vendored (see THIRD-PARTY-NOTICES.md).
- `test/`: `node --test test/` (Node.js 22 or later).

Serve the folder as static files at the root of its own origin (it loads `/core`, `/ui` and `/chain`), with `/api`
going to a Sphragis node. Based on the Nostra wallet (see LICENSE).
