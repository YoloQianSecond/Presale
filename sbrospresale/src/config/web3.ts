import { http, createConfig } from 'wagmi'
import { bsc } from 'wagmi/chains'
import { metaMask, coinbaseWallet, walletConnect } from 'wagmi/connectors'

export const config = createConfig({
  chains: [bsc],
  connectors: [
    metaMask(),
    coinbaseWallet({
      appName: 'Elio Villas RWA Platform',
      appLogoUrl: 'https://trlco.world/static/media/logo.065404ecb1a6efffca9e27e2919d33e5.svg'
    }),
    walletConnect({
      projectId: 'your-project-id-here'
    })
  ],
  transports: {
    [bsc.id]: http('https://bsc-dataseed.binance.org'),
  },
})

// BEP-20 Token Contract addresses on BNB Smart Chain (BSC)
// Official BEP-20 token contracts on BSC mainnet
export const USDT_CONTRACT = '0x55d398326f99059fF775485246999027B3197955' // Tether USD (BSC-Peg)
export const USDC_CONTRACT = '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d' // USD Coin (BSC-Peg)

// Recipient wallet address for BEP-20 token transfers
export const RECIPIENT_WALLET = '0xe6E807900Ed47945e46B2f7CDc248a7b63CbA8CD' as const

// ERC-20/BEP-20 ABI for token transfer functions
// BEP-20 is compatible with ERC-20 standard
export const ERC20_ABI = [
  {
    "type": "function",
    "name": "transfer",
    "inputs": [
      {"name": "_to", "type": "address"},
      {"name": "_value", "type": "uint256"}
    ],
    "outputs": [{"name": "", "type": "bool"}],
    "stateMutability": "nonpayable",
    "constant": false
  },
  {
    "type": "function",
    "name": "balanceOf",
    "inputs": [{"name": "_owner", "type": "address"}],
    "outputs": [{"name": "balance", "type": "uint256"}],
    "stateMutability": "view",
    "constant": true
  },
  {
    "type": "function",
    "name": "decimals",
    "inputs": [],
    "outputs": [{"name": "", "type": "uint8"}],
    "stateMutability": "view",
    "constant": true
  },
  {
    "type": "function",
    "name": "symbol",
    "inputs": [],
    "outputs": [{"name": "", "type": "string"}],
    "stateMutability": "view",
    "constant": true
  },
  {
    "type": "function",
    "name": "name",
    "inputs": [],
    "outputs": [{"name": "", "type": "string"}],
    "stateMutability": "view",
    "constant": true
  },
  {
    "type": "function",
    "name": "allowance",
    "inputs": [
      {"name": "_owner", "type": "address"},
      {"name": "_spender", "type": "address"}
    ],
    "outputs": [{"name": "", "type": "uint256"}],
    "stateMutability": "view",
    "constant": true
  },
  {
    "type": "function",
    "name": "approve",
    "inputs": [
      {"name": "_spender", "type": "address"},
      {"name": "_value", "type": "uint256"}
    ],
    "outputs": [{"name": "", "type": "bool"}],
    "stateMutability": "nonpayable",
    "constant": false
  }
] as const