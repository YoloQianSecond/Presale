export interface Investment {
  id: string;
  address: string;
  amount: number;
  timestamp: number;
  txHash?: string;
}

export interface PresaleStats {
  totalRaised: number;
  hardCap: number;
  minInvestment: number;
  apy: number;
}

export interface LeaderboardEntry {
  address: string;
  totalInvested: number;
  rank: number;
}