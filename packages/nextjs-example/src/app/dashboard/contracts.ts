export type ContractDashboardEntry = {
  id: string;
  name: string;
  category: string;
  description: string;
  crate: string;
  client: string;
  contractId: string;
  demoHref?: string;
  sourceHref: string;
};

export const CONTRACTS: ContractDashboardEntry[] = [
  {
    id: "escrow",
    name: "Escrow",
    category: "Payments",
    description: "Create funded escrows, inspect participant records, release funds, refund, or resolve a dispute.",
    crate: "escrow",
    client: "escrow.Client",
    contractId: "CBYCNDVIYDPVJ4BH24NCUISNOBVBVB4FQWAYSN6MXYP35BRR43APNAIS",
    demoHref: "/escrow",
    sourceHref: "https://github.com/Meet-hybrid/soroban-forge/blob/develop/packages/typescript-sdk/src/clients/escrow.ts",
  },
  {
    id: "vesting",
    name: "Vesting",
    category: "Payments",
    description: "Create token schedules, inspect vesting progress, claim vested funds, and manage beneficiary changes.",
    crate: "vesting",
    client: "vesting.Client",
    contractId: "CD6WITI5QWDSD5Y35JVEQHARJUQMZJHSLHQTFKAZC4RQZ62YZMEO5WH4",
    demoHref: "/vesting",
    sourceHref: "https://github.com/Meet-hybrid/soroban-forge/blob/develop/packages/typescript-sdk/src/clients/vesting.ts",
  },
  {
    id: "wallet",
    name: "Multi-sig wallet",
    category: "Wallets",
    description: "Create shared wallets, deposit XLM, propose withdrawals, and confirm or reject transactions.",
    crate: "multi-sig-wallet",
    client: "multisig.Client",
    contractId: "CAKJPYC3GBPWN5PS52PJSJP7CBWJ2ERRULW2ZOSTZX5KMKKU7ZYHIOV2",
    demoHref: "/multisig",
    sourceHref: "https://github.com/Meet-hybrid/soroban-forge/blob/develop/packages/typescript-sdk/src/clients/multisig.ts",
  },
  {
    id: "subscriptions",
    name: "Subscriptions",
    category: "Payments",
    description: "Create recurring payment agreements, manage allowances, pause or resume billing, and charge due subscriptions.",
    crate: "subscription-payments",
    client: "subscription.Client",
    contractId: "CDA5VN3WTDNZRMWX25SF6TD34IO6GJ7PSGFPFJC5U6AKUNTL56YSVWZQ",
    demoHref: "/subscriptions",
    sourceHref: "https://github.com/Meet-hybrid/soroban-forge/blob/develop/packages/typescript-sdk/src/clients/subscription.ts",
  },
  {
    id: "royalties",
    name: "Marketplace royalties",
    category: "Marketplace",
    description: "Inspect royalty configuration and settlement APIs for single sales, batches, and split recipients.",
    crate: "marketplace-royalties",
    client: "marketplace.Client",
    contractId: "CDESTXLKT5FCNHCFBMFKYT6DB4TBDOLLGCTDFBXDTQXPXIEEWEXIY3HS",
    sourceHref: "https://github.com/Meet-hybrid/soroban-forge/blob/develop/packages/typescript-sdk/src/clients/marketplace.ts",
  },
  {
    id: "dao",
    name: "DAO governance",
    category: "Governance",
    description: "Inspect proposals, voting power, vote receipts, governance policy, and proposal execution APIs.",
    crate: "dao-governance",
    client: "dao.Client",
    contractId: "CB2CERPP2KVDRJWVUATATMEXDX4QSGYCQFE7WVZDMNWCI6UK4B2H37N7",
    sourceHref: "https://github.com/Meet-hybrid/soroban-forge/blob/develop/packages/typescript-sdk/src/clients/dao.ts",
  },
];
