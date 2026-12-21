import Link from "next/link";

import { CONTRACTS, type ContractDashboardEntry } from "./contracts";

export const metadata = {
  title: "Contract dashboard | Soroban Forge",
  description: "Explore the six Soroban Forge contracts and their testnet demos.",
};

function ContractCard({ contract }: { contract: ContractDashboardEntry }) {
  return (
    <article className="card dashboard-contract">
      <div className="dashboard-contract-heading">
        <div>
          <p className="dashboard-eyebrow">{contract.category}</p>
          <h2>{contract.name}</h2>
        </div>
        <span className={contract.demoHref ? "badge" : "badge badge-alert"}>
          {contract.demoHref ? "Interactive demo" : "Explorer / SDK"}
        </span>
      </div>
      <p>{contract.description}</p>
      <dl className="dashboard-facts">
        <div>
          <dt>Testnet contract</dt>
          <dd>
            <a className="mono-link break" href={`https://stellar.expert/explorer/testnet/contract/${contract.contractId}`}>
              {contract.contractId}
            </a>
          </dd>
        </div>
        <div>
          <dt>Client crate</dt>
          <dd><code>{contract.client}</code></dd>
        </div>
      </dl>
      <div className="dashboard-actions">
        {contract.demoHref ? (
          <Link className="btn btn-primary" href={contract.demoHref}>Open demo</Link>
        ) : (
          <a className="btn" href={contract.sourceHref}>Explore contract API</a>
        )}
        <a className="btn" href={`https://github.com/Meet-hybrid/soroban-forge/tree/develop/crates/${contract.crate}`}>
          Contract source
        </a>
      </div>
    </article>
  );
}

export default function DashboardPage() {
  return (
    <main className="site-container app-page">
      <p className="home-meta">Stellar testnet · Soroban Forge v0.2.1</p>
      <h1 className="page-title">Contract dashboard</h1>
      <p className="page-sub">
        A single entry point for all six Soroban Forge contracts. Connect a wallet from an
        interactive demo to submit transactions; contract addresses and source links are
        available even when you only need to inspect the deployed contracts.
      </p>
      <section className="dashboard-grid" aria-label="Soroban Forge contracts">
        {CONTRACTS.map((contract) => <ContractCard key={contract.id} contract={contract} />)}
      </section>
      <p className="note">
        This is an unaudited testnet demonstration. Do not connect a mainnet wallet or use real funds.
      </p>
    </main>
  );
}
