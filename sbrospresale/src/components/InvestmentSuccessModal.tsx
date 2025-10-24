import React from 'react'
import { CheckCircle, X, ExternalLink, Copy } from 'lucide-react'

interface InvestmentSuccessModalProps {
  isOpen: boolean
  onClose: () => void
  amount: number
  txHash: string
}

export const InvestmentSuccessModal: React.FC<InvestmentSuccessModalProps> = ({
  isOpen,
  onClose,
  amount,
  txHash
}) => {
  const [copied, setCopied] = React.useState(false)

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)

  const formatTxHash = (hash: string) =>
    `${hash.slice(0, 10)}...${hash.slice(-8)}`

  const copyTxHash = async () => {
    try {
      await navigator.clipboard.writeText(txHash)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const viewOnBscScan = () => {
    window.open(`https://bscscan.com/tx/${txHash}`, '_blank')
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="flex items-center space-x-3">
            <CheckCircle className="w-8 h-8 text-white" />
            <div>
              <h2 className="text-xl font-bold">Investment Successful!</h2>
              <p className="text-green-100">Your transaction has been confirmed</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Investment Amount */}
          <div className="bg-gray-700 rounded-xl p-4 mb-6">
            <div className="text-center">
              <p className="text-sm text-gray-300 mb-1">Investment Amount</p>
              <p className="text-3xl font-bold text-white">{formatCurrency(amount)}</p>
            </div>
          </div>

          {/* Transaction Hash */}
          <div className="mb-6">
            <p className="text-sm font-medium text-gray-300 mb-2">Transaction Hash</p>
            <div className="flex items-center space-x-2 bg-gray-700 rounded-lg p-3">
              <code className="text-sm text-gray-300 flex-1 font-mono">
                {formatTxHash(txHash)}
              </code>
              <button
                onClick={copyTxHash}
                className="p-1 hover:bg-gray-600 rounded transition-colors"
                title="Copy transaction hash"
              >
                <Copy className={`w-4 h-4 ${copied ? 'text-orange-500' : 'text-gray-400'}`} />
              </button>
            </div>
            {copied && (
              <p className="text-xs text-orange-500 mt-1">Copied to clipboard!</p>
            )}
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={viewOnBscScan}
              className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-xl font-medium transition-colors"
            >
              <ExternalLink className="w-4 h-4 text-white" />
              <span>View on BscScan</span>
            </button>
            
            <button
              onClick={onClose}
              className="w-full bg-gray-700 hover:bg-gray-600 text-white py-3 px-4 rounded-xl font-medium transition-colors"
            >
              Continue Investing
            </button>
          </div>

          {/* Success Message */}
          <div className="mt-6 p-4 bg-green-900/30 rounded-xl border border-green-700">
            <p className="text-sm text-green-300 text-center">
              🎉 Thank you for your investment! You'll start earning 6% APY on your tokenized real estate investment.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}