import React, { useState } from 'react'
import { Gift, TrendingUp, Users, Shield, Zap, ChevronRight, ExternalLink, X } from 'lucide-react'

interface ImageModalProps {
  isOpen: boolean
  onClose: () => void
  imageUrl: string
  title: string
}

const ImageModal: React.FC<ImageModalProps> = ({ isOpen, onClose, imageUrl, title }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="relative max-w-4xl max-h-[90vh] w-full">
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors z-10"
        >
          <X className="w-8 h-8" />
        </button>
        <div className="bg-gray-800 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-4 border-b border-gray-700">
            <h3 className="text-lg font-semibold text-white">
              {title === 'Token Pricing Structure' ? (
                <a 
                  href={imageUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 underline"
                >
                  {title}
                </a>
              ) : (
                title
              )}
            </h3>
          </div>
          <div className="p-4">
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-auto max-h-[70vh] object-contain rounded-lg"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

interface TabContent {
  id: string
  title: string
  icon: React.ComponentType<{ className?: string }>
  content: {
    heading: string
    description: string
    features: string[]
    highlight?: string
    highlightButtons?: Array<{
      label: string
      url: string
    }>
    ctaCopy?: string
  }
}

const tabsData: TabContent[] = [
  {
    id: 'Overview',
    title: 'Overview',
    icon: Gift,
    content: {
      heading: 'Generate 8% monthly revenue distribution by buying $TRLCO.',
      description: '$TRLCO is our ecosystem utility token that drives the TRL ecosystem. During phase one, users will be able to stake, earn rewards and get first dibs at investing in our $TRLX asset-backed tokens to earn USDT yield. Phase two unlocks global accommodation and lifestyle perks.',
      features: [
        '$TRLCO: unlocks your first asset- backed token that holds established F&B businesses ($SBROS).',
        '$SBROS: Transparent distribution based on actual business performance.',
        '$TRLCO: stake to increase membership tiers, unlocking greater rewards.',
        '$SBROS: Exclusive real world in- outlet perks.'
      ],
      highlight: '$60,000 average monthly revenue',
      ctaCopy: ' No bullshit yield generation & rewards. Ready to start earning?'
    }
  },
  {
    id: 'TRLCO-benefits',
    title: 'TRLCO Benefits',
    icon: Zap,
    content: {
      heading: '18% below listing price, TGE in October 2025. The time is here',
      description: 'We\'re here to change the way people live and invest globally. $TRLCO unlocks the gateway into our ecosystem enabling you to live the lifestyle you want, and safely identify, learn and invest in real world businesses and assets that generate real yield. Diversify the safe way, with us, starting with $TRLCO.',
      features: [
        '1:1 token distribution upon presale completion',
        'Stake, upgrade your membership, earn more rewards.',
        'Join a real world rewards global lifestyle ecosystem',
        'Tradeable on supported exchanges post-launch.'
      ],
      highlight: '10+ years of proven business operations',
      ctaCopy: 'Unlocking the perfect lifestyle starts with us!'
    }
  },
  {
    id: 'SBROS-rewards',
    title: '$SBROS Rewards',
    icon: TrendingUp,
    content: {
      heading: 'Unlocking USDT monthly yields with real world businesses.',
      description: '$SBROS! Introducing SmashBro\'s restaurant group, comprising of 2 restaurant and bars, with an expansion strategy to 5 outlets post tokenization. All token holders will receive a guaranteed 8% revenue share monthly – as the business expands token holders will also receive revenue across the entire group! And you guested it! Distributed in USDT!',
      features: [
        'Unlock in-outlet perks, discounts and rewards.',
        'Monthly 8% revenue sharing from established F&B businesses.',
        'Transparent yield distribution tagged to business performance.',
        'Tradeable on asset exchanges when launched.'
      ],
      highlight: 'Start earning after 30 days',
      highlightButtons: [
        {
          label: 'View Business History',
          url: 'https://example.com/business-history'
        },
        {
          label: 'Financial Reports',
          url: 'https://example.com/financial-reports'
        },
      ],
      ctaCopy: 'Minimum risk, maximum return! Hold the rights to revenue via tokenization and earn from real world businesses!'
    }
  },
  {
    id: 'community',
    title: 'Community',
    icon: Users,
    content: {
      heading: 'Join a community that invests in global assets, businesses and lifestyles.',
      description: 'Join the TRL community as we build the largest global tokenized investment access to businesses and assets. Earn together, expand together and upgrade lifestyles together. We\'re here to introduce a seamless, borderless and accessible RWA world - starting with living.',
      features: [
        'Enjoy early access to upcoming tokenized portfolios in real estate and businesses.',
        'Global perks at major web3 and blockchain events with $TRLCO.',
        'Community expansion and governance participation',
        'Gain the upside of the utility token, and the safety of an asset- backed ecosystem.'
      ],
      highlight: 'Exclusive investor community',
      ctaCopy: ' Ready to OWN the World? We are, and we\'re inviting you to be part of it.'
    }
  },
  {
    id: 'presale-details',
    title: 'Presale Details',
    icon: Shield,
    content: {
      heading: 'Enjoy the one and only asset-token airdrop with our $TRLCO Presale',
      description: 'The one and only time we will be airdropping our asset- backed token for FREE for you to gain immediate yield. Balance your risk, maximize your rewards.',
      features: [
        '$SBROS Perks',
        '$SBROS Token Details',
      ],
      highlight: 'Audited smart contracts',
      highlightButtons: [
        {
          label: 'Whitepaper',
          url: 'https://whitepaper.trlco.world/trl/economy/usdtrlco-ecosystem-token'
        },
        ],
      ctaCopy: 'You\'ll eventually earn back your investment with our $SBROS yield. Ready to build a new World together now? We believe we can, and will.'
    }
  }
]

export const InvestRewardsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Overview')
  const [modalState, setModalState] = useState<{
    isOpen: boolean
    imageUrl: string
    title: string
  }>({
    isOpen: false,
    imageUrl: '',
    title: ''
  })

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId)
  }

  const handleKeyDown = (event: React.KeyboardEvent, tabId: string) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handleTabClick(tabId)
    }
  }

  const handleExternalLink = (url: string) => {
    // Check if we're in an iframe
    const isInIframe = (() => {
      try {
        return window.self !== window.top
      } catch (e) {
        return true
      }
    })()
    
    if (isInIframe) {
      // Send message to parent to open the link
      window.parent.postMessage({
        type: 'ELIO_VILLAS_OPEN_EXTERNAL_LINK',
        url: url,
        target: '_blank'
      }, '*')
    } else {
      // Open directly
      window.open(url, '_blank')
    }
  }

  const openModal = (imageUrl: string, title: string) => {
    setModalState({
      isOpen: true,
      imageUrl,
      title
    })
  }

  const closeModal = () => {
    setModalState({
      isOpen: false,
      imageUrl: '',
      title: ''
    })
  }

  const activeContent = tabsData.find(tab => tab.id === activeTab)?.content

  return (
    <section className="min-h-screen bg-gray-900 flex items-center" data-section="invest-rewards">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="mb-8 flex justify-center">
            <img 
              src="https://ik.imagekit.io/bvuvtjzgv/Picture%202.png"
              alt="TRL Logo"
             className="max-w-full h-auto max-h-72 sm:max-h-90 lg:max-h-108 object-contain"
            />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">
            Double the Rewards, Double the Benefits.
          </h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
Seamless, borderless, and accessible — TRL is redefining real estate. $TRLCO is your entry point into a lifestyle without borders, giving you instant digital access to real estate and living anywhere in the world. The presale is live — this is your moment to get in early.
          </p>
        </div>

        {/* Main Content - 2 Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Column - Tabs (25% width on large screens) */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700 shadow-lg">
              <h3 className="text-lg font-semibold text-white mb-6">Explore Benefits</h3>
              
              {/* Tab Navigation */}
              <nav className="space-y-2" role="tablist" aria-label="Investment benefits">
                {tabsData.map((tab) => {
                  const IconComponent = tab.icon
                  const isActive = activeTab === tab.id
                  
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={isActive}
                      aria-controls={`panel-${tab.id}`}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => handleTabClick(tab.id)}
                      onKeyDown={(e) => handleKeyDown(e, tab.id)}
                      className={`w-full flex items-center space-x-3 p-4 rounded-xl font-medium transition-all duration-200 text-left focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 focus:ring-offset-gray-800 ${
                        isActive
                          ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg transform scale-105'
                          : 'bg-gray-700 text-gray-300 hover:text-white hover:bg-gray-600 shadow-md hover:shadow-lg border border-gray-600 hover:border-gray-500'
                      }`}
                    >
                      <div className={`p-2 rounded-lg ${
                        isActive ? 'bg-white/20' : 'bg-gray-600'
                      }`}>
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-medium">{tab.title}</span>
                      {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
                    </button>
                  )
                })}
              </nav>
            </div>
          </div>

          {/* Right Column - Content (75% width on large screens) */}
          <div className="lg:col-span-3">
            <div className="bg-gray-800 rounded-2xl border border-gray-700 shadow-lg overflow-hidden">
              {activeContent && (
                <div
                  id={`panel-${activeTab}`}
                  role="tabpanel"
                  aria-labelledby={`tab-${activeTab}`}
                  className="p-8 transition-all duration-300 ease-in-out"
                >
                  {/* Content Header */}
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold text-white mb-3">
                      {activeContent.heading}
                    </h3>
                    <p className="text-gray-300 text-lg leading-relaxed">
                      {activeContent.description}
                    </p>
                  </div>

                  {/* Highlight Badge */}
                  {activeContent.highlight && (
                    <div className="mb-6">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-medium rounded-full">
                          ⭐ {activeContent.highlight}
                        </span>
                        {activeContent.highlightButtons && activeContent.highlightButtons.map((button, index) => (
                          <button
                            key={index}
                            onClick={() => window.open(button.url, '_blank')}
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-full transition-colors duration-200 shadow-md hover:shadow-lg"
                          >
                            <span>{button.label}</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Features List */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-white mb-4">Key Features:</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeContent.features.map((feature, index) => (
                        <div
                          key={index}
                          className={`flex items-start space-x-3 p-4 bg-gray-700 rounded-lg border border-gray-600 ${
                            activeTab === 'presale-details' && index < 2 ? 'cursor-pointer hover:bg-gray-600 hover:border-orange-500 transition-all duration-200' : ''
                          }`}
                          onClick={() => {
                            if (activeTab === 'presale-details' && index === 0) {
                              openModal('https://ik.imagekit.io/bvuvtjzgv/image_2025-09-21_23-35-40.png?updatedAt=1758469071813', 'Token Pricing Structure')
                            } else if (activeTab === 'presale-details' && index === 1) {
                              openModal('https://ik.imagekit.io/bvuvtjzgv/image_2025-09-21_23-36-02.png?updatedAt=1758469118138', '$SBROS Token Details')
                            }
                          }}
                        >
                          <div className="flex-shrink-0 w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                          <span className={`text-gray-300 text-sm leading-relaxed ${
                            activeTab === 'presale-details' && index < 2 ? 'hover:text-white' : ''
                          }`}>
                            {feature}
                            {activeTab === 'presale-details' && index < 2 && <span className="ml-2 text-orange-400 text-xs">(Click to view)</span>}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Call to Action Copy */}
                  {activeContent.ctaCopy && (
                    <div className="mt-8 p-6 bg-gradient-to-r from-blue-900/30 to-indigo-900/30 rounded-xl border border-blue-700">
                      <p className="text-blue-300 text-center text-lg leading-relaxed font-medium">
                        {activeContent.ctaCopy}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile-Optimized Tab Content */}
        <div className="lg:hidden mt-8">
          <div className="text-center">
            <p className="text-sm text-gray-400">
              Swipe through tabs above to explore all investment benefits
            </p>
          </div>
        </div>
      </div>

      {/* Image Modal */}
      <ImageModal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        imageUrl={modalState.imageUrl}
        title={modalState.title}
      />
    </section>
  )
}