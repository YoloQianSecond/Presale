import React from 'react'
import { WagmiProvider } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { config } from './config/web3'
import { usePresaleData } from './hooks/usePresaleData'
import { Hero } from './components/Hero'
import { ProgressBar } from './components/ProgressBar'
import { InvestmentForm } from './components/InvestmentForm'
import { InvestRewardsSection } from './components/InvestRewardsSection'
import { Leaderboard } from './components/Leaderboard'
import { WalletConnection } from './components/WalletConnection'
import { TRLOverview } from './components/TRLOverview'
import { TabbedCarousel } from './components/TabbedCarousel'

const queryClient = new QueryClient()

function PresaleApp({ isInIframe = false }: { isInIframe?: boolean }) {
  const { stats, leaderboard, progressPercentage, loading, refreshData } = usePresaleData()

  return (
    <div className={`min-h-screen bg-gray-900 ${isInIframe ? 'iframe-embedded' : ''}`}>
      {/* Navigation */}
      <nav className={`bg-gray-800/90 backdrop-blur-sm border-b border-gray-700/50 z-40 ${isInIframe ? 'relative' : 'sticky top-0'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <a 
                href="https://trlco.world" 
                target="_blank" 
                rel="noopener noreferrer"
                className="hover:opacity-80 transition-opacity"
              >
                <img 
                  src="https://trlco.world/static/media/logo.065404ecb1a6efffca9e27e2919d33e5.svg" 
                  alt="Bali Logo" 
                  className="w-10 h-10"
                />
              </a>
            </div>
            <WalletConnection />
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <Hero />

      {/* Scrolling Text Bar */}
      <div className="bg-white h-[2vh] overflow-hidden flex items-center">
        <div className="animate-scroll whitespace-nowrap text-black font-bold text-sm tracking-wider flex">
          <span className="inline-block">TRLCO - LIVE SEAMLESS - LIVE BORDERLESS - LIVE ACCESSIBLE&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
          <span className="inline-block">TRLCO - LIVE SEAMLESS - LIVE BORDERLESS - LIVE ACCESSIBLE&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
          <span className="inline-block">TRLCO - LIVE SEAMLESS - LIVE BORDERLESS - LIVE ACCESSIBLE&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
          <span className="inline-block">TRLCO - LIVE SEAMLESS - LIVE BORDERLESS - LIVE ACCESSIBLE&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
          <span className="inline-block">TRLCO - LIVE SEAMLESS - LIVE BORDERLESS - LIVE ACCESSIBLE&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
          <span className="inline-block">TRLCO - LIVE SEAMLESS - LIVE BORDERLESS - LIVE ACCESSIBLE&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative">
        {/* Invest and Get Rewarded Section */}
        <InvestRewardsSection />

        {/* Tabbed Carousel Section */}
        <TabbedCarousel />

        {/* TRL Overview Section */}
        <TRLOverview />

      </div>

    </div>
  )
}

function App() {
  // Check if running in iframe and adjust styling accordingly
  const isInIframe = (() => {
    try {
      // Multiple checks for iframe detection
      const check1 = window.self !== window.top
      const check2 = window.parent !== window.self
      
      console.log('App iframe detection:', {
        'window.self !== window.top': check1,
        'window.parent !== window.self': check2,
        'window.self': window.self,
        'window.top': window.top,
        'window.parent': window.parent,
        'same window objects': window.self === window.parent
      })
      
      return check1 || check2
    } catch (e) {
      console.log('App iframe detection error:', e)
      return true
    }
  })()
  
  React.useEffect(() => {
    console.log('App loaded. isInIframe:', isInIframe)
    if (isInIframe) {
      // Add iframe-specific styling or behavior
      document.body.classList.add('iframe-mode')
      
      // Request wallet state when page loads
      console.log('🔄 Requesting wallet state from parent...')
      window.parent.postMessage({ type: 'ELIO_VILLAS_REQUEST_WALLET_STATE' }, '*')
      
      // Optional: Send message to parent window when loaded
      window.parent.postMessage({
        type: 'ELIO_VILLAS_LOADED',
        height: document.body.scrollHeight
      }, '*')

      // Send periodic height updates
      const sendHeightUpdate = () => {
        const height = Math.max(
          document.body.scrollHeight,
          document.body.offsetHeight,
          document.documentElement.clientHeight,
          document.documentElement.scrollHeight,
          document.documentElement.offsetHeight
        )
        
        window.parent.postMessage({
          type: 'ELIO_VILLAS_HEIGHT_UPDATE',
          height: height,
          timestamp: Date.now()
        }, '*')
      }

      // Send height updates when content changes
      const resizeObserver = new ResizeObserver(() => {
        setTimeout(sendHeightUpdate, 100) // Small delay to ensure DOM is updated
      })
      
      resizeObserver.observe(document.body)
      
      // Send initial height after a short delay
      setTimeout(sendHeightUpdate, 500)
      
      // Listen for messages from parent window
      const handleParentMessage = (event: MessageEvent) => {
        // Filter out unwanted messages
        const unwantedMessages = [
          'setImmediate',
          'metamask-contentscript',
          'metamask-inpage'
        ]
        
        // Skip logging if it's an unwanted message
        const isUnwantedMessage = typeof event.data === 'string' && 
          unwantedMessages.some(unwanted => event.data.includes(unwanted)) ||
          (typeof event.data === 'object' && event.data?.target && 
           unwantedMessages.some(unwanted => event.data.target.includes(unwanted)))
        
        if (isUnwantedMessage) {
          return // Skip processing unwanted messages
        }
        
        console.log('🎯 ELIO RECEIVED:', event.data, 'Origin:', event.origin)
        
        // For now, allow all origins for testing - you can restrict later
        // if (event.origin !== 'https://trl-authentication-s-hzi4.bolt.host') return
        
        switch (event.data.type) {
          case 'ELIO_VILLAS_SCROLL_TO_TOP':
            window.scrollTo({ top: 0, behavior: 'smooth' })
            break
            
          case 'ELIO_VILLAS_SCROLL_TO_INVEST':
            const investForm = document.querySelector('[data-section="invest"]')
            if (investForm) {
              investForm.scrollIntoView({ behavior: 'smooth' })
            }
            break
            
          case 'ELIO_VILLAS_GET_STATS':
            // This would need to be implemented with access to stats
            window.parent.postMessage({
              type: 'ELIO_VILLAS_STATS_RESPONSE',
              data: {
                // Would need to pass stats from PresaleApp component
                message: 'Stats not available at App level'
              }
            }, '*')
            break
            
          case 'ELIO_VILLAS_THEME_CHANGE':
            // Handle theme changes if needed
            if (event.data.theme) {
              document.body.setAttribute('data-theme', event.data.theme)
            }
            break
            
          case 'ELIO_VILLAS_OPEN_EXTERNAL_LINK':
            // Handle external link opening requests
            if (event.data.url) {
              window.open(event.data.url, event.data.target || '_blank')
            }
            break
            
          case 'WALLET_STATE_UPDATE':
            console.log('💰 Wallet data received:', event.data.payload)
            const { isConnected, address, isConnecting, userEmail } = event.data.payload || {}
            console.log('📡 Processing wallet state update:', {
              isConnected,
              address,
              isConnecting,
              userEmail
            })
            
            // You can dispatch this to a global state manager or context
            // For now, we'll just log it and potentially trigger UI updates
            
            // Example: Update a custom event that components can listen to
            const walletUpdateEvent = new CustomEvent('walletStateUpdate', {
              detail: { isConnected, address, isConnecting, userEmail }
            })
            window.dispatchEvent(walletUpdateEvent)
            break
            
          case 'ELIO_VILLAS_WALLET_STATE_RESPONSE':
            console.log('💰 Initial wallet data received:', event.data.payload)
            const walletState = event.data.payload || {}
            console.log('📡 Processing initial wallet state:', walletState)
            
            // Dispatch initial wallet state
            const initialWalletEvent = new CustomEvent('walletStateUpdate', {
              detail: walletState
            })
            window.dispatchEvent(initialWalletEvent)
            break
        }
      }
      
      window.addEventListener('message', handleParentMessage)
      
      return () => {
        // Add origin validation for security
        // Uncomment and modify the line below to restrict to specific domains
        // if (event.origin !== 'https://your-domain.com') return
        resizeObserver.disconnect()
        window.removeEventListener('message', handleParentMessage)
      }
    }
  }, [isInIframe])

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <PresaleApp isInIframe={isInIframe} />
      </QueryClientProvider>
    </WagmiProvider>
  )
}

export default App