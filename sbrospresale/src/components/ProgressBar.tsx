import React from 'react'
import { DollarSign, Target, FileText } from 'lucide-react'

interface ProgressBarProps {
  totalRaised: number
  hardCap: number
  progressPercentage: number
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  totalRaised,
  hardCap,
  progressPercentage
}) => {
  const formatCurrency = (amount: number) => 
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)

  const handleViewDocuments = () => {
    // Check if we're in an iframe - more reliable detection
    const isInIframe = (() => {
      try {
        // Multiple checks for iframe detection
        const check1 = window.self !== window.top
        const check2 = window.parent !== window.self
        
        console.log('Iframe detection checks:', {
          'window.self !== window.top': check1,
          'window.parent !== window.self': check2,
          'window.location': window.location.href
        })
        
        return check1 && check2
      } catch (e) {
        console.log('Iframe detection error (likely cross-origin):', e)
        // If we get an error, we're likely in an iframe with cross-origin restrictions
        return true
      }
    })()
    
    console.log('Button clicked! isInIframe:', isInIframe)
    
    if (isInIframe) {
      // If in iframe, send message to parent to open the link
      console.log('Sending postMessage to parent window')
      
      const message = {
        type: 'ELIO_VILLAS_OPEN_EXTERNAL_LINK',
        url: 'https://drive.google.com/drive/folders/1Cri8c2n4qO-QdxTYG8OYm8lUyiWt-00F?usp=sharing',
        target: '_blank',
        source: 'elio-villas-iframe'
      }
      
      console.log('PostMessage payload:', message)
      
      // Send to parent with wildcard origin for maximum compatibility
      window.parent.postMessage(message, '*')
      
      // Also try sending to top window in case of nested iframes
      if (window.top && window.top !== window.parent) {
        window.top.postMessage(message, '*')
      }
      
      // Fallback: try to open directly after a delay
      setTimeout(() => {
        console.log('Fallback: attempting direct open')
        try {
          window.open('https://drive.google.com/drive/folders/1Cri8c2n4qO-QdxTYG8OYm8lUyiWt-00F?usp=sharing', '_blank')
        } catch (error) {
          console.error('Fallback failed:', error)
        }
      }, 1000)
      
    } else {
      // If not in iframe, open normally
      console.log('Opening link directly')
      window.open('https://drive.google.com/drive/folders/1Cri8c2n4qO-QdxTYG8OYm8lUyiWt-00F?usp=sharing', '_blank')
    }
  }
  return (
    <>
      <div className="bg-gray-800 rounded-2xl shadow-xl border border-gray-700 p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <Target className="w-6 h-6 text-orange-500 mr-3" />
          Presale Progress
        </h2>
        <div className="text-right">
          <div className="text-sm text-gray-400">Hard Cap</div>
          <div className="text-lg font-semibold text-white">{formatCurrency(hardCap)}</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm font-medium text-gray-300">Funding Progress</span>
          <span className="text-sm font-semibold text-blue-600">{progressPercentage.toFixed(1)}%</span>
        </div>
        
        <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-1000 ease-out relative overflow-hidden"
            style={{ width: `${progressPercentage}%` }}
          >
            {/* Animated shine effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"></div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-green-900/50 to-green-800/50 rounded-xl p-4 border border-green-700">
          <div className="flex items-center mb-2">
            <DollarSign className="w-5 h-5 text-orange-500 mr-2" />
            <span className="text-sm font-medium text-green-300">Raised</span>
          </div>
          <div className="text-2xl font-bold text-green-300">{formatCurrency(totalRaised)}</div>
        </div>
        
        <div className="bg-gradient-to-br from-blue-900/50 to-blue-800/50 rounded-xl p-4 border border-blue-700">
          <div className="flex items-center mb-2">
            <Target className="w-5 h-5 text-orange-500 mr-2" />
            <span className="text-sm font-medium text-blue-300">Remaining</span>
          </div>
          <div className="text-2xl font-bold text-blue-300">{formatCurrency(hardCap - totalRaised)}</div>
        </div>
      </div>

      {/* Due Diligence Button */}
      <div className="mt-6">
        <button
          onClick={handleViewDocuments}
          className="w-full flex items-center justify-center space-x-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white py-3 px-6 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          <FileText className="w-5 h-5" />
          <span>View Due Diligence Documents</span>
        </button>
      </div>
      </div>
    </>
  )
}