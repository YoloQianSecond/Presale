import React, { useEffect, useState } from 'react'
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract, useChainId, useSwitchChain, useChains } from 'wagmi'
import { getPublicClient } from '@wagmi/core/actions'
import { readContract as viemReadContract } from 'viem/actions'
import { parseUnits, formatUnits } from 'viem'
import { Building2, TrendingUp, Shield, Clock, DollarSign, ArrowRight, Loader2, AlertTriangle, Wifi, WifiOff } from 'lucide-react'
import { USDT_CONTRACT, USDC_CONTRACT, RECIPIENT_WALLET, ERC20_ABI, config } from '../config/web3'
import { InvestmentSuccessModal } from './InvestmentSuccessModal'
import { bsc } from 'wagmi/chains'
import { validateWalletAddress, validateNumericRange } from '../lib/inputSanitization'
import { supabase } from '../lib/supabase'

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

export const Hero: React.FC = () => {
  const [scrollY, setScrollY] = useState(0)
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 30, hours: 0, minutes: 0, seconds: 0 })
  const [amount, setAmount] = useState<string>('')
  const [selectedToken, setSelectedToken] = useState<'USDT' | 'USDC'>('USDT')
  const [accessCode, setAccessCode] = useState<string>('')
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [successData, setSuccessData] = useState<{ amount: number; txHash: string } | null>(null)
  const [processedHashes, setProcessedHashes] = useState<Set<string>>(new Set())
  const [realTimeChainId, setRealTimeChainId] = useState<number | null>(null)

  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const chains = useChains()
  const { switchChain, isPending: isSwitchingChain } = useSwitchChain()
  const { writeContract, isPending, data: hash, reset: resetWriteContract } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ 
    hash: hash,
  })

  const minInvestment = 250

  // Predefined access codes (same as InvestmentForm)
  const ACCESS_CODES = [
    'CHERRYCOCO',
    'JIAQIAN',
    'MELISA', 
    'GAFFOR',
    'ADRIANSIM',
    'WARREN',
    'CGEORGE',
    'AMANDA',
    'TRLCO',
    'BRAINX',
    'GOLDCHAU',
    'GHOSTCLUB',
    'YICHEN',
    'BAILI',
    'YOUYOU',
    'WANGZAI',
    'BDVENTURES',
    'BDGEMX',
    'CAPTAINCAPITAL',
    'BLOCKTALKERS',
    'CAPRISHELL',
    'IDC',
    'RAKYATKRIPTO',
    'FCI',
    'CMCOMMUNITY',
    'RUMAHSAHABAT',
    'GOBELLCALLS',
    'SHINEIGEMS',
    'UNIVERSALCALL',
    'WALLSTREETBETS',
    'LAMBEKRIPTO'
  ]

  // Countdown timer logic
  useEffect(() => {
    // Fixed target date: 12am, 31st October 2025
    const targetDate = new Date('2025-10-31T00:00:00.000Z')
    
    const timer = setInterval(() => {
      const now = new Date().getTime()
      const distance = targetDate.getTime() - now
      
      if (distance > 0) {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000)
        })
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 })
      }
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Network detection
  useEffect(() => {
    const checkNetwork = async () => {
      if (window.ethereum && isConnected) {
        try {
          const currentChainId = await window.ethereum.request({ method: 'eth_chainId' })
          const chainIdDecimal = parseInt(currentChainId, 16)
          setRealTimeChainId(chainIdDecimal)
        } catch (error) {
          console.error('Failed to check network:', error)
        }
      }
    }

    checkNetwork()
    const interval = setInterval(checkNetwork, 2000)
    return () => clearInterval(interval)
  }, [isConnected, chainId])

  // Listen for network changes
  useEffect(() => {
    if (window.ethereum) {
      const handleChainChanged = (chainId: string) => {
        const chainIdDecimal = parseInt(chainId, 16)
        setRealTimeChainId(chainIdDecimal)
        setTimeout(() => window.location.reload(), 1000)
      }

      window.ethereum.on('chainChanged', handleChainChanged)
      return () => {
        window.ethereum.removeListener('chainChanged', handleChainChanged)
      }
    }
  }, [])

  const isOnBSC = isConnected && (realTimeChainId === bsc.id || chainId === bsc.id)
  const actualChainId = realTimeChainId || chainId
  const currentChainName = chains.find(chain => chain.id === chainId)?.name || 'Unknown Network'

  // Check user's token balance
  const contractAddress = selectedToken === 'USDT' ? USDT_CONTRACT : USDC_CONTRACT
  const { data: balance } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: [address as `0x${string}`],
    query: {
      enabled: !!address && isConnected && (realTimeChainId === bsc.id)
    }
  })

  // Handle successful transaction
  useEffect(() => {
    if (isSuccess && hash && address && amount && !processedHashes.has(hash)) {
      console.log('🎯 Transaction successful, saving to database:', { hash, address, amount, selectedToken, accessCode })
      setSuccessData({ amount: parseFloat(amount), txHash: hash })
      setShowSuccessModal(true)
      setProcessedHashes(prev => new Set(prev).add(hash))
      
      // Save to database
      saveInvestmentToSupabase(hash, address, parseFloat(amount))
      
      // Reset form
      setAmount('')
      setAccessCode('')
    }
  }, [isSuccess, hash, address, amount, processedHashes])
  
  const saveInvestmentToSupabase = async (txHash: string, walletAddress: string, investmentAmount: number) => {
    try {
      // Normalize the access code here in the save function
      const normalizedAccessCode = accessCode.trim().toUpperCase()
      
      console.log('💾 [HERO] Access code being sent to database:', {
        accessCode,
        normalizedAccessCode,
        accessCodeLength: accessCode?.length,
        accessCodeType: typeof accessCode
      })
      
      console.log('💾 [HERO] Attempting to save investment to Supabase:', {
        wallet_address: walletAddress,
        amount: investmentAmount,
        token_type: selectedToken,
        tx_hash: txHash,
        access_code: normalizedAccessCode // Use the normalized access code
      })
      
      // First, test if Supabase connection is working
      console.log('🔍 [HERO] Testing Supabase connection...')
      const { data: testData, error: testError } = await supabase
        .from('investments')
        .select('count')
        .limit(1)
      
      if (testError) {
        console.error('❌ [HERO] Supabase connection test failed:', testError)
        throw new Error(`Supabase connection failed: ${testError.message}`)
      }
      
      console.log('✅ [HERO] Supabase connection test successful')
      
      // Now attempt the RPC call
      console.log('🚀 [HERO] Calling secure_insert_investment RPC...')
      const { data, error } = await supabase
        .rpc('secure_insert_investment', {
          p_wallet_address: walletAddress,
          p_amount: investmentAmount,
          p_token_type: selectedToken,
          p_tx_hash: txHash,
          p_access_code: normalizedAccessCode // Pass the normalized access code
        })
      
      console.log('📊 [HERO] Supabase RPC response:', { 
        data, 
        error,
        hasData: !!data,
        hasError: !!error,
        dataType: typeof data,
        errorType: typeof error
      })
      
      if (error) {
        console.error('❌ [HERO] Supabase RPC error:', error)
        throw new Error(`Database error: ${error.message}`)
      }
      
      // Check if data is null or undefined
      if (!data) {
        console.error('❌ [HERO] RPC returned null/undefined data')
        throw new Error('Database function returned no data')
      }
      
      // Parse the response if it's a string
      let parsedData = data
      if (typeof data === 'string') {
        try {
          parsedData = JSON.parse(data)
          console.log('🔄 [HERO] Parsed string response:', parsedData)
        } catch (parseError) {
          console.error('❌ [HERO] Failed to parse response:', parseError)
          throw new Error('Invalid response format from database')
        }
      }
      
      if (data && !data.success) {
        console.error('❌ [HERO] Database function returned error:', data)
        throw new Error(`Database function error: ${data.error || 'Unknown error'}`)
      } else {
        console.log('✅ [HERO] Investment saved to Supabase successfully:', data)
        
        // Verify the save by querying the database
        console.log('🔍 [HERO] Verifying save by querying database...')
        const { data: verifyData, error: verifyError } = await supabase
          .from('investments')
          .select('*')
          .eq('tx_hash', txHash)
          .single()
        
        if (verifyError) {
          console.warn('⚠️ [HERO] Could not verify save:', verifyError)
        } else {
          console.log('✅ [HERO] Save verified - record found:', verifyData)
        }
      }
      
    } catch (error) {
      console.error('❌ [HERO] Failed to save investment:', error)
      
      // Show detailed error to user for debugging
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      alert(`❌ [HERO] Investment transaction was successful, but failed to save to database: ${errorMessage}. Please contact support with your transaction hash: ${txHash}`)
    }
  }

  const handleSwitchToBSC = async () => {
    try {
      await switchChain({ chainId: bsc.id })
    } catch (error) {
      console.error('Failed to switch to BSC:', error)
      alert('Failed to switch to BSC network. Please switch manually in your wallet.')
    }
  }

  const handleInvest = async () => {
    if (!isConnected || !address) {
      alert('Please connect your wallet first')
      return
    }

    if (!isOnBSC) {
      alert('Please switch to BNB Smart Chain (BSC) network first')
      return
    }

    const investmentAmount = parseFloat(amount)
    if (investmentAmount < minInvestment) {
      alert(`Minimum investment is $${minInvestment}`)
      return
    }

    if (!accessCode) {
      alert('Please enter an access code')
      return
    }

    // Debug access code validation
    console.log('🔍 ACCESS CODE DEBUG:', {
      userInput: accessCode,
      userInputLength: accessCode.length,
      userInputType: typeof accessCode,
      trimmed: accessCode.trim(),
      upperCase: accessCode.toUpperCase(),
      isInArray: ACCESS_CODES.includes(accessCode),
      isInArrayTrimmed: ACCESS_CODES.includes(accessCode.trim()),
      isInArrayUpper: ACCESS_CODES.includes(accessCode.toUpperCase()),
      availableCodes: ACCESS_CODES,
      cocoIndex: ACCESS_CODES.indexOf('COCO')
    })
    const normalizedAccessCode = accessCode.trim().toUpperCase()
    if (!ACCESS_CODES.includes(normalizedAccessCode)) {
      alert('Invalid access code. Please check your code and try again.')
      return
    }
    
    // Update the accessCode state to use the normalized version
    setAccessCode(normalizedAccessCode)

    try {
      const currentChainId = await window.ethereum?.request({ method: 'eth_chainId' })
      const currentChainIdDecimal = parseInt(currentChainId, 16)
      
      if (currentChainIdDecimal !== bsc.id) {
        alert(`Network mismatch detected! Please ensure you're on BNB Smart Chain (Chain ID: ${bsc.id}). Current: ${currentChainIdDecimal}`)
        return
      }

      // USDT on BSC uses 18 decimals, USDC on BSC uses 18 decimals
      const tokenDecimals = selectedToken === 'USDT' ? 18 : 18
      const tokenAmount = parseUnits(amount, tokenDecimals)

      if (balance && balance < tokenAmount) {
        return
      }

      console.log('🔍 TOKEN TRANSFER DETAILS:')
      console.log('Token Contract:', contractAddress)
      console.log('Token Decimals:', tokenDecimals)
      console.log('Amount (human):', amount)
      console.log('Amount (wei):', tokenAmount.toString())
      console.log('Recipient:', RECIPIENT_WALLET)
      console.log('User Balance:', balance?.toString())

      await writeContract({
        chainId: bsc.id,
        address: contractAddress as `0x${string}`,
        abi: ERC20_ABI,
        functionName: 'transfer',
        args: [RECIPIENT_WALLET, tokenAmount],
      })
      
    } catch (contractError) {
      console.error('BEP-20 token transfer failed:', contractError)
      
      if (contractError instanceof Error) {
        if (contractError.message.includes('insufficient funds') || contractError.message.includes('insufficient balance')) {
          alert(`❌ Insufficient ${selectedToken} balance. Please ensure you have enough ${selectedToken} tokens in your wallet.`)
        } else if (contractError.message.includes('User rejected')) {
          alert('❌ Transaction was cancelled by user.')
        } else if (contractError.message.includes('network')) {
          alert('❌ Network error detected. Please ensure you are on BNB Smart Chain and try again.')
        } else if (contractError.message.includes('gas')) {
          alert('❌ Gas estimation failed. Please ensure you have enough BNB for gas fees and try again.')
        } else {
          alert(`❌ Transaction failed: ${contractError.message}`)
        }
      } else {
        alert('❌ Transaction failed. Please try again.')
      }
    }
  }

  const handleCloseModal = () => {
    setShowSuccessModal(false)
    setSuccessData(null)
    // Reset the write contract hook to clear any pending states
    resetWriteContract()
  }

  const isValidAmount = amount && parseFloat(amount) >= minInvestment
  const isValidCode = accessCode && ACCESS_CODES.includes(accessCode)
  const isProcessing = isPending || isConfirming
  const buttonText = isPending ? 'Confirming Transaction...' : 
                     isConfirming ? 'Processing Investment...' : 
                     isSuccess ? 'Investment Complete!' :
                     isConnected ? 'Invest Now' : 'Connect Wallet to Invest'

  const formatBalance = (bal: bigint | undefined) => {
    if (!bal) return '0'
    try {
      const formatted = formatUnits(bal, 18)
      return parseFloat(formatted).toFixed(2)
    } catch {
      return '0'
    }
  }

  return (
    <section className="relative bg-gray-900 overflow-hidden min-h-screen flex items-center">
      {/* Background Image */}
      <div 
        className="absolute inset-0"
        style={{
          transform: `translateY(${scrollY * 0.5}px)`,
          transition: 'transform 0.1s ease-out'
        }}
      >
        <img 
          src="https://ik.imagekit.io/bvuvtjzgv/photo_2025-09-15_12-28-12.jpg?updatedAt=1757910748837"  
          alt="SBROS Background" 
          className="w-full h-[120%] object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gray-900/60"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Column - TRLCO Logo, Countdown Timer, and Text */}
          <div className="text-center lg:text-left">
            {/* TRLCO Logo */}
            <div className="mb-8 flex justify-center">
              <img 
                src="https://ik.imagekit.io/bvuvtjzgv/Picture%201.png"
                alt="TRL Header"
                className="max-w-full h-auto max-h-48 sm:max-h-60 lg:max-h-72 object-contain"
              />
            </div>
            
            {/* Countdown Timer */}
            <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-8 border border-gray-700 shadow-2xl text-center">
              <div className="flex items-center justify-center mb-6">
                <Clock className="w-8 h-8 text-orange-500 mr-3" />
                <h2 className="text-2xl font-bold text-white">Time Remaining</h2>
              </div>
              
              <div className="grid grid-cols-4 gap-4 text-center">
                <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl p-4">
                  <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">{timeLeft.days}</div>
                  <div className="text-xs sm:text-sm text-orange-100">Days</div>
                </div>
                <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl p-4">
                  <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">{timeLeft.hours}</div>
                  <div className="text-xs sm:text-sm text-orange-100">Hours</div>
                </div>
                <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl p-4">
                  <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">{timeLeft.minutes}</div>
                  <div className="text-xs sm:text-sm text-orange-100">Minutes</div>
                </div>
                <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl p-4">
                  <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">{timeLeft.seconds}</div>
                  <div className="text-xs sm:text-sm text-orange-100">Seconds</div>
                </div>
              </div>
            </div>

            {/* New Text Section */}
            <div className="mt-8 bg-gradient-to-r from-blue-900/30 to-indigo-900/30 rounded-2xl p-6 border border-blue-700 shadow-lg">
              <p className="text-blue-300 text-center lg:text-left text-lg leading-relaxed font-medium">
                In our exclusive presale, ALL token buyers will receive our yield bearing asset-backed token for FREE! Welcome to the future of yield generation and rewards.
              </p>
            </div>
          </div>

          {/* Right Column - Investment Form */}
          <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-700 p-8">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <DollarSign className="w-6 h-6 text-orange-500 mr-3" />
              Participate Now
            </h2>

            {/* Network Indicator */}
            <div className="mb-6">
              <div className={`flex items-center justify-between p-4 rounded-xl border-2 ${
                isConnected && chainId === bsc.id 
                  ? 'border-green-700 bg-green-900/30' 
                  : isConnected && realTimeChainId === bsc.id
                    ? 'border-yellow-700 bg-yellow-900/30'
                  : isConnected 
                    ? 'border-red-700 bg-red-900/30' 
                    : 'border-gray-700 bg-gray-800'
              }`}>
                <div className="flex items-center space-x-3">
                  {isConnected ? (
                    realTimeChainId === bsc.id ? (
                      <Wifi className="w-5 h-5 text-orange-500" />
                    ) : (
                      <WifiOff className="w-5 h-5 text-orange-500" />
                    )
                  ) : (
                    <WifiOff className="w-5 h-5 text-orange-500" />
                  )}
                  <div>
                    <div className="font-medium text-sm">
                      {isConnected ? (
                        realTimeChainId === bsc.id ? (
                          <span className="text-green-300">Connected to BNB Smart Chain</span>
                        ) : realTimeChainId && chainId !== realTimeChainId ? (
                          <span className="text-yellow-300">Network Sync Issue</span>
                        ) : (
                          <span className="text-red-300">Connected to {currentChainName}</span>
                        )
                      ) : (
                        <span className="text-gray-400">Not Connected</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  isConnected && realTimeChainId === bsc.id 
                    ? 'bg-green-800 text-green-300' 
                  : isConnected && realTimeChainId && chainId !== realTimeChainId
                    ? 'bg-yellow-800 text-yellow-300'
                    : isConnected 
                      ? 'bg-red-800 text-red-300' 
                      : 'bg-gray-700 text-gray-400'
                }`}>
                  {isConnected && realTimeChainId === bsc.id ? 'Ready' : 
                   isConnected && realTimeChainId && chainId !== realTimeChainId ? 'Syncing' :
                   isConnected ? 'Wrong Network' : 'Disconnected'}
                </div>
              </div>
            </div>

            {/* Network Warning */}
            {isConnected && realTimeChainId && realTimeChainId !== bsc.id && (
              <div className="mb-6 p-4 bg-yellow-900/30 border border-yellow-700 rounded-xl">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="w-5 h-5 text-orange-500 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="font-medium text-yellow-300 mb-2">Wrong Network</h3>
                    <p className="text-sm text-yellow-200 mb-3">
                      You're currently connected to Chain ID: {realTimeChainId}. This platform requires BNB Smart Chain (BSC - Chain ID: 56).
                    </p>
                    <button
                      onClick={handleSwitchToBSC}
                      disabled={isSwitchingChain}
                      className="flex items-center space-x-2 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
                    >
                      {isSwitchingChain ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Switching...</span>
                        </>
                      ) : (
                        <span>Switch to BSC Network</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Token Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Select Token
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(['USDT', 'USDC'] as const).map((token) => (
                  <button
                    key={token}
                    onClick={() => setSelectedToken(token)}
                    className={`p-4 rounded-xl border-2 font-medium transition-all duration-200 ${
                      selectedToken === token
                        ? 'border-blue-500 bg-blue-900/30 text-blue-300'
                        : 'border-gray-600 hover:border-gray-500 text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    {token}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Contribution Amount (USDT/USDC)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <DollarSign className="h-5 w-5 text-orange-500" />
                </div>
                <input
                  type="number"
                  min={minInvestment}
                  step="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={`Minimum $${minInvestment}`}
                  className="block w-full pl-10 pr-3 py-4 border border-gray-600 bg-gray-700 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400"
                />
              </div>
              <p className="mt-2 text-sm text-gray-400">
                Minimum contribution: ${minInvestment}
              </p>
              {isConnected && balance !== undefined && (
                <p className="mt-1 text-sm text-blue-600">
                  Your {selectedToken} balance: {formatBalance(balance)} {selectedToken}
                </p>
              )}
            </div>

            {/* Access Code Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Access Code <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                  placeholder="Enter your access code"
                  className="block w-full px-4 py-4 border border-gray-600 bg-gray-700 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg placeholder-gray-400 font-mono"
                />
              </div>
              <p className="mt-2 text-sm text-gray-400">
                Required: Enter a valid access code to proceed with investment
              </p>
              {accessCode && !ACCESS_CODES.includes(accessCode) && (
                <p className="mt-1 text-sm text-red-400">
                  ❌ Invalid access code. Please check and try again.
                </p>
              )}
              {accessCode && ACCESS_CODES.includes(accessCode) && (
                <p className="mt-1 text-sm text-green-400">
                  ✅ Valid access code
                </p>
              )}
            </div>

            {/* Balance Warning */}
            {isConnected && balance !== undefined && amount && (
              parseFloat(amount) > parseFloat(formatBalance(balance)) && (
                <div className="mb-4 p-3 bg-yellow-900/30 border border-yellow-700 rounded-lg">
                  <p className="text-sm text-yellow-300">
                    ⚠️ Insufficient {selectedToken} balance. You need {amount} {selectedToken} but only have {formatBalance(balance)} {selectedToken}.
                  </p>
                </div>
              )
            )}

            {/* Investment Button */}
            <button
              onClick={handleInvest}
              disabled={!isConnected || (realTimeChainId !== bsc.id) || !isValidAmount || !isValidCode || isProcessing}
              className={`w-full flex items-center justify-center space-x-3 py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-200 relative ${
                isConnected && (realTimeChainId === bsc.id) && isValidAmount && isValidCode && !isProcessing
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg hover:shadow-xl'
                  : 'bg-gray-600 text-gray-400 cursor-not-allowed'
              }`}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{buttonText}</span>
                </>
              ) : (
                <>
                  <span>
                    {!isConnected ? 'Connect Wallet to Invest' : 
                     (realTimeChainId !== bsc.id) ? 'Switch to BSC Network' : 
                     !isValidCode ? 'Enter Valid Access Code' :
                     `Send ${selectedToken} Tokens`}
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            {/* Disclaimer */}
            <p className="mt-4 text-xs text-gray-400 text-center">
              🔒 This will send {selectedToken} tokens to the contribution wallet. 
              Minimum contribution: ${minInvestment}
            </p>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      {successData && (
        <InvestmentSuccessModal
          isOpen={showSuccessModal}
          onClose={handleCloseModal}
          amount={successData.amount}
          txHash={successData.txHash}
        />
      )}
    </section>
  )
}