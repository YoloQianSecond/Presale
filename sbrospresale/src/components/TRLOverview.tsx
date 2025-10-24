import React from 'react'
import { Globe, TrendingUp, Building2, Coins, Zap } from 'lucide-react'

export const TRLOverview: React.FC = () => {
  return (
    <section className="min-h-screen bg-gray-900 flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl mb-6">
            <Globe className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">
            About $SBROS
          </h2>
          <div className="max-w-4xl mx-auto">
            <p className="text-xl text-gray-300 leading-relaxed font-light">
              With more than <span className="font-semibold text-orange-400">10 years of excellence </span> in the Food & Beverage industry, $SBROS has built a trusted reputation for delivering <span className="font-semibold text-orange-400">consistent quality</span>, <span className="font-semibold text-orange-400">strong profitability</span>, and <span className="font-semibold text-orange-400">sustainable growth</span>. By combining operational expertise, consumer loyalty, and strategic expansion, $SBROS continues to create value for both <span className="font-semibold text-orange-400">partners and investors</span>.
            </p>
            <p className="text-xl text-gray-300 leading-relaxed font-light mt-4">
              Our model is simple: generate stable profits, distribute constant yields, and reinvest in innovation to ensure long-term success.
            </p>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Global Presence */}
          <div className="group relative bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-700 hover:border-orange-500 text-center">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-900/10 to-red-900/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 w-12 h-12 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 mx-auto">
                <Globe className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-4">Global Presence & Accessibility</h3>
              <p className="text-gray-300 leading-relaxed">
                $SBROS has grown from a local F&B venture into a brand with global ambitions, accessible to a wide customer base and supported by a strong distribution network.
              </p>
            </div>
          </div>

          {/* Proven Profitability */}
          <div className="group relative bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-700 hover:border-orange-500 text-center">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-900/10 to-red-900/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative">
              <div className="bg-gradient-to-r from-green-500 to-green-600 w-12 h-12 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 mx-auto">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-4">Proven & Sustainable Profitability</h3>
              <p className="text-gray-300 leading-relaxed">
                With over a decade in the market, $SBROS has demonstrated consistent revenue streams and steady profit margins, ensuring reliability and confidence for stakeholders.
              </p>
            </div>
          </div>

          {/* Yield Distribution */}
          <div className="group relative bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-700 hover:border-orange-500 text-center">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-900/10 to-red-900/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative">
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 w-12 h-12 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 mx-auto">
                <Coins className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-4">Yield Distribution</h3>
              <p className="text-gray-300 leading-relaxed">
                Unlike speculative ventures, $SBROS delivers real, recurring yields to investors, backed by tangible business performance rather than market fluctuations.
              </p>
            </div>
          </div>

          {/* Innovation & Growth */}
          <div className="group relative bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-700 hover:border-orange-500 text-center">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-900/10 to-red-900/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative">
              <div className="bg-gradient-to-r from-orange-500 to-red-500 w-12 h-12 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 mx-auto">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-4">Innovation & Growth</h3>
              <p className="text-gray-300 leading-relaxed">
                $SBROS continues to expand its portfolio of brands and outlets, leveraging data-driven strategies and modern consumer trends to stay ahead of the curve.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}