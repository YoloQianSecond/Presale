import React from 'react'
import { Trophy, Medal, Award } from 'lucide-react'
import { LeaderboardEntry } from '../types'

interface LeaderboardProps {
  leaderboard: LeaderboardEntry[]
  loading?: boolean
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ leaderboard, loading = false }) => {
  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-5 h-5 text-orange-500" />
      case 2:
        return <Medal className="w-5 h-5 text-orange-400" />
      case 3:
        return <Award className="w-5 h-5 text-orange-300" />
      default:
        return <div className="w-5 h-5 bg-orange-100 rounded-full flex items-center justify-center text-xs font-bold text-orange-600">{rank}</div>
    }
  }

  const formatAddress = (address: string) => 
    `${address.slice(0, 6)}...${address.slice(-4)}`

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)

  return (
    <div className="bg-gray-800 rounded-2xl shadow-xl border border-gray-700 p-8">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
        <Trophy className="w-6 h-6 text-orange-500 mr-3" />
        Top Contributors
      </h2>

      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-8 text-gray-400">
            <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-3"></div>
            <p>Loading leaderboard...</p>
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <Trophy className="w-12 h-12 text-orange-300 mx-auto mb-3" />
            <p>No contributions yet. Be the first!</p>
          </div>
        ) : (
          leaderboard.map((entry) => (
            <div
              key={entry.address}
              className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-200 hover:shadow-md ${
                entry.rank <= 3
                  ? 'bg-gradient-to-r from-yellow-900/30 to-amber-900/30 border-yellow-700'
                  : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
              }`}
            >
              <div className="flex items-center space-x-4">
                <div className="flex items-center justify-center w-10 h-10">
                  {getRankIcon(entry.rank)}
                </div>
                <div>
                  <div className="font-mono text-sm font-medium text-white">
                    {formatAddress(entry.address)}
                  </div>
                  <div className="text-xs text-gray-400">
                    Rank #{entry.rank}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-white">
                  {formatCurrency(entry.totalInvested)}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {leaderboard.length > 0 && (
        <div className="mt-6 p-4 bg-gradient-to-r from-blue-900/30 to-indigo-900/30 rounded-xl border border-blue-700">
          <p className="text-sm text-blue-300 text-center">
            🎉 Congratulations to our top contributors! Top 3 will receive $2,000USD worth of stays amongst them while the runner ups to top 10 will receive additional allocations to their contributions.
          </p>
        </div>
      )}
    </div>
  )
}