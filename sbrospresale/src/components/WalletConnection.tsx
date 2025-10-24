import React from 'react'
import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { Wallet, ChevronDown, LogOut, Smartphone } from 'lucide-react'

export const WalletConnection: React.FC = () => {
  const { address, isConnected } = useAccount()
  const { connect, connectors, isPending } = useConnect()
  const { disconnect } = useDisconnect()

  const formatAddress = (addr: string) => 
    `${addr.slice(0, 6)}...${addr.slice(-4)}`

  const getWalletIcon = (connectorName: string) => {
    switch (connectorName.toLowerCase()) {
      case 'metamask':
        return <Wallet className="w-4 h-4 text-orange-500" />
      case 'coinbase wallet':
        return <div className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">C</div>
      default:
        return <Wallet className="w-4 h-4 text-gray-600" />
    }
  }

  const getWalletDisplayName = (connectorName: string) => {
    switch (connectorName.toLowerCase()) {
      case 'metamask':
        return 'MetaMask'
      case 'coinbase wallet':
        return 'Coinbase Wallet'
      default:
        return connectorName
    }
  }
  if (isConnected && address) {
    return (
      <div className="relative group">
        <button className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl">
          <Wallet className="w-5 h-5" />
          <span>{formatAddress(address)}</span>
          <ChevronDown className="w-4 h-4" />
        </button>
        
        <div className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-xl shadow-xl border border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
          <div className="p-4">
            <p className="text-sm text-gray-300 mb-2">Connected to:</p>
            <p className="text-sm font-mono bg-gray-700 p-2 rounded text-white">{formatAddress(address)}</p>
            <button
              onClick={() => disconnect()}
              className="flex items-center space-x-2 text-red-400 hover:text-red-300 text-sm mt-3 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Disconnect</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative group">
      <button className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl">
        <Wallet className="w-5 h-5" />
        <span>Connect Wallet</span>
        <ChevronDown className="w-4 h-4" />
      </button>
      
      <div className="absolute right-0 mt-2 w-64 bg-gray-800 rounded-xl shadow-xl border border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
        <div className="p-4">
          <h3 className="font-semibold text-white mb-3">Choose your wallet</h3>
          <div className="space-y-2">
            {connectors.map((connector) => (
              <button
                key={connector.uid}
                onClick={() => connect({ connector })}
                disabled={isPending}
                className="w-full flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-700 transition-colors text-left disabled:opacity-50"
              >
                <div className="w-8 h-8 bg-gray-700 rounded-lg flex items-center justify-center">
                  {getWalletIcon(connector.name)}
                </div>
                <span className="font-medium text-white">{getWalletDisplayName(connector.name)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}