# Soroban Forge — Next.js Contract Dashboard

An interactive testnet application showcasing the six Soroban Forge contracts
on Stellar: escrow, vesting, multi-sig wallet, subscriptions, marketplace
royalties, and DAO governance.

> [!WARNING]
> **Testnet-only and unaudited.** Do not use this example with Mainnet keys,
> accounts, or real funds.

## Contract dashboard

Open `/dashboard` to see all six deployed contract addresses, their Rust
crates, and generated TypeScript clients in one place. The dashboard links to
the existing interactive flows for escrow, vesting, multi-sig, and
subscriptions. Marketplace royalties and DAO governance currently link to
their deployed contracts and generated client APIs; dedicated transaction
screens for those two contracts are not yet included.

## Getting Started

### Prerequisites

- Node.js >= 20
- Built TypeScript SDK in `packages/typescript-sdk`

### Build the SDK First

From the repository root:

```bash
npm --prefix packages/typescript-sdk run build
```

### Install and Run the Example

```bash
cd packages/nextjs-example
npm install
npm run dev
```

Open [http://localhost:3000/dashboard](http://localhost:3000/dashboard).

## Testing & Verification

Run the deterministic state and dashboard catalog tests:

```bash
npm test
```

To run linting and production build checks:

```bash
npm run lint
npm run build
```

The dedicated Next.js example workflow runs the SDK build, example tests,
lint, and production build for relevant pull requests and pushes to
`develop`.
