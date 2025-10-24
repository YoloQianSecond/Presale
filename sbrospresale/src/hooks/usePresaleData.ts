import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { Investment, PresaleStats, LeaderboardEntry } from '../types'

// Storage keys
const STORAGE_KEYS = {
  INVESTMENTS: 'elio-villas-investments',
  TOTAL_RAISED: 'elio-villas-total-raised',
  MIGRATION_COMPLETE: 'elio-villas-supabase-migration'
}

// Initial presale stats - starts at $0
const INITIAL_STATS: PresaleStats = {
  totalRaised: 0, // Starting at $0
  hardCap: 1900000, // $1.9M hard cap
  minInvestment: 5000, // $5000 minimum
  apy: 6
}

// Clear localStorage for fresh Supabase migration
const clearLocalStorageForMigration = () => {
  const migrationComplete = localStorage.getItem(STORAGE_KEYS.MIGRATION_COMPLETE)
  
  if (!migrationComplete) {
    // Clear all old localStorage data
    localStorage.removeItem(STORAGE_KEYS.INVESTMENTS)
    localStorage.removeItem(STORAGE_KEYS.TOTAL_RAISED)
    
    // Mark migration as complete
    localStorage.setItem(STORAGE_KEYS.MIGRATION_COMPLETE, 'true')
    
    console.log('🧹 Local storage cleared for Supabase migration')
  }
}

// Load data from localStorage
const loadInvestments = (): Investment[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.INVESTMENTS)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

const loadTotalRaised = (): number => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.TOTAL_RAISED)
    return stored ? parseFloat(stored) : 0
  } catch {
    return 0
  }
}

// Save data to localStorage
const saveInvestments = (investments: Investment[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.INVESTMENTS, JSON.stringify(investments))
  } catch (error) {
    console.error('Failed to save investments:', error)
  }
}

const saveTotalRaised = (total: number) => {
  try {
    localStorage.setItem(STORAGE_KEYS.TOTAL_RAISED, total.toString())
  } catch (error) {
    console.error('Failed to save total raised:', error)
  }
}

export const usePresaleData = () => {
  // Clear localStorage on first load for migration
  useEffect(() => {
    clearLocalStorageForMigration()
  }, [])

  const [stats, setStats] = useState<PresaleStats>(() => ({
    ...INITIAL_STATS,
    totalRaised: 0 // Start fresh with Supabase
  }))
  const [investments, setInvestments] = useState<Investment[]>([])
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch data from Supabase
  const fetchSupabaseData = useCallback(async () => {
    try {
      setLoading(true)
      console.log('🔍 Skipping Supabase query - using empty data for now')
      
      // Skip Supabase query for outdated investments table
      // Initialize with empty data
      const investmentsData: any[] = []
      
      console.log('📊 Using empty data (Supabase skipped):', investmentsData)
      
      // Transform Supabase data to our format
      const transformedInvestments: Investment[] = (investmentsData || []).map(inv => ({
        id: inv.id.toString(),
        address: inv.wallet_address,
        amount: inv.amount,
        timestamp: new Date(inv.created_at).getTime(),
        txHash: inv.tx_hash
      }))
      
      console.log('🔄 Transformed investments:', transformedInvestments)
      
      setInvestments(transformedInvestments)
      
      // Calculate total raised
      const totalRaised = transformedInvestments.reduce((sum, inv) => sum + inv.amount, 0)
      console.log('💰 Total raised calculated:', totalRaised)
      setStats(prev => ({ ...prev, totalRaised }))
      
      // Generate leaderboard
      const addressTotals = transformedInvestments.reduce((acc, inv) => {
        acc[inv.address] = (acc[inv.address] || 0) + inv.amount
        return acc
      }, {} as Record<string, number>)
      
      const leaderboardData = Object.entries(addressTotals)
        .map(([address, totalInvested]) => ({ address, totalInvested, rank: 0 }))
        .sort((a, b) => b.totalInvested - a.totalInvested)
        .map((entry, index) => ({ ...entry, rank: index + 1 }))
        .slice(0, 10)
      
      console.log('🏆 Leaderboard generated:', leaderboardData)
      setLeaderboard(leaderboardData)
      
    } catch (error) {
      console.error('❌ Error fetching Supabase data:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  const refreshData = useCallback(() => {
    console.log('🔄 Manual data refresh triggered')
    fetchSupabaseData()
  }, [fetchSupabaseData])

  // Initial data load
  useEffect(() => {
    fetchSupabaseData()
  }, [fetchSupabaseData])

  // Calculate progress percentage based on actual investments
  const progressPercentage = Math.min((stats.totalRaised / stats.hardCap) * 100, 100)

  return {
    stats,
    investments,
    leaderboard,
    progressPercentage,
    loading,
    refreshData
  }
}