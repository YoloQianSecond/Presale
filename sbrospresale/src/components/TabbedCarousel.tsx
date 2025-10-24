import React, { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, MapPin, Calendar, Home, Star, Clock, Lightbulb, Zap, CalendarDays, TrendingUp } from 'lucide-react'

interface CarouselSlide {
  id: number
  title: string
  content: string
  image: string
  subtitle?: string
}

interface TabData {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  slides: CarouselSlide[]
}

const tabsData: TabData[] = [
  {
    id: 'about-the-business',
    label: 'About The Business',
    icon: MapPin,
    slides: [
      {
        id: 1,
        title: 'Proven Track Record',
        subtitle: 'Over 10 years of success',
        content: 'SBROS has been operating successfully for more than 10 years with multiple F&B outlets, demonstrating consistent profitability and market expertise.',
        image: 'https://ik.imagekit.io/bvuvtjzgv/TRLX%20-%20SBRO%20Sales%20Deck%20(V1%20070625)%20_Auto-saved__pages-to-jpg-0001.jpg?updatedAt=1758461670445' 
      },
      {
        id: 2,
        title: 'Professional Management',
        subtitle: 'Expert team leadership',
        content: 'Our experienced management team ensures optimal operations and consistent revenue generation across all business locations.',
        image: 'https://ik.imagekit.io/bvuvtjzgv/TRLX%20-%20SBRO%20Sales%20Deck%20(V1%20070625)%20_Auto-saved__pages-to-jpg-0002.jpg?updatedAt=1758461670855'
      },
      {
        id: 3,
        title: 'Diversified Portfolio',
        subtitle: 'Multiple revenue streams',
        content: 'Multiple F&B outlets provide diversified revenue streams, reducing risk and ensuring stable returns for investors.',
        image: 'https://ik.imagekit.io/bvuvtjzgv/TRLX%20-%20SBRO%20Sales%20Deck%20(V1%20070625)%20_Auto-saved__pages-to-jpg-0003.jpg?updatedAt=1758461670964'
      },
      {
        id: 4,
        title: 'Market Leadership',
        subtitle: 'Established brand presence',
        content: 'SBROS has established itself as a leading F&B brand with strong customer loyalty and market recognition.',
        image: 'https://ik.imagekit.io/bvuvtjzgv/TRLX%20-%20SBRO%20Sales%20Deck%20(V1%20070625)%20_Auto-saved__pages-to-jpg-0004.jpg?updatedAt=1758461670867'
      },
      {
        id: 5,
        title: 'Market Leadership',
        subtitle: 'Established brand presence',
        content: 'SBROS has established itself as a leading F&B brand with strong customer loyalty and market recognition.',
        image: 'https://ik.imagekit.io/bvuvtjzgv/TRLX%20-%20SBRO%20Sales%20Deck%20(V1%20070625)%20_Auto-saved__pages-to-jpg-0005.jpg?updatedAt=1758461670970'
      },
      {
        id: 6,
        title: 'Market Leadership',
        subtitle: 'Established brand presence',
        content: 'SBROS has established itself as a leading F&B brand with strong customer loyalty and market recognition.',
        image: 'https://ik.imagekit.io/bvuvtjzgv/TRLX%20-%20SBRO%20Sales%20Deck%20(V1%20070625)%20_Auto-saved__pages-to-jpg-0006.jpg?updatedAt=1758461671002'
      },
      {
        id: 7,
        title: 'Market Leadership',
        subtitle: 'Established brand presence',
        content: 'SBROS has established itself as a leading F&B brand with strong customer loyalty and market recognition.',
        image: 'https://ik.imagekit.io/bvuvtjzgv/TRLX%20-%20SBRO%20Sales%20Deck%20(V1%20070625)%20_Auto-saved__pages-to-jpg-0007.jpg?updatedAt=1758461670870'
      },
      {
        id: 8,
        title: 'Market Leadership',
        subtitle: 'Established brand presence',
        content: 'SBROS has established itself as a leading F&B brand with strong customer loyalty and market recognition.',
        image: 'https://ik.imagekit.io/bvuvtjzgv/TRLX%20-%20SBRO%20Sales%20Deck%20(V1%20070625)%20_Auto-saved__pages-to-jpg-0008.jpg?updatedAt=1758461670210'
      },
      {
        id: 9,
        title: 'Market Leadership',
        subtitle: 'Established brand presence',
        content: 'SBROS has established itself as a leading F&B brand with strong customer loyalty and market recognition.',
        image: 'https://ik.imagekit.io/bvuvtjzgv/TRLX%20-%20SBRO%20Sales%20Deck%20(V1%20070625)%20_Auto-saved__pages-to-jpg-0009.jpg?updatedAt=1758461670605'
      }
    ]
  }
]

interface CarouselProps {
  slides: CarouselSlide[]
  autoPlay?: boolean
  autoPlayInterval?: number
}

const Carousel: React.FC<CarouselProps> = ({ slides, autoPlay = false, autoPlayInterval = 5000 }) => {
  const [currentSlide, setCurrentSlide] = useState(0)

  useEffect(() => {
    if (!autoPlay) return

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, autoPlayInterval)

    return () => clearInterval(interval)
  }, [autoPlay, autoPlayInterval, slides.length])

  const goToSlide = (index: number) => {
    setCurrentSlide(index)
  }

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
  }

  return (
    <div className="relative w-full aspect-video overflow-hidden rounded-2xl shadow-lg">
      {/* Slides */}
      <div 
        className="flex transition-transform duration-500 ease-in-out h-full"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {slides.map((slide) => (
          <div key={slide.id} className="w-full h-full flex-shrink-0 relative">
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-orange-500/80 backdrop-blur-sm hover:bg-orange-600 text-white p-2 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-orange-500/80 backdrop-blur-sm hover:bg-orange-600 text-white p-2 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl"
        aria-label="Next slide"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Dot Pagination */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-200 ${
              index === currentSlide
                ? 'bg-white scale-110'
                : 'bg-white/50 hover:bg-white/70'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  )
}

export const TabbedCarousel: React.FC = () => {
  const [activeTab, setActiveTab] = useState('about-the-business')

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId)
  }

  const handleKeyDown = (event: React.KeyboardEvent, tabId: string) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handleTabChange(tabId)
    }
  }

  return (
    <section className="min-h-screen bg-gray-900 flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="mb-8 flex justify-center">
            <img 
              src="https://ik.imagekit.io/bvuvtjzgv/smashbros.webp?updatedAt=1758008344199"
              alt="SMASHBROS - Bosko & Granite"
              className="max-w-full h-auto max-h-32 sm:max-h-40 lg:max-h-48 object-contain"
            />
          </div>
          <p className="text-lg text-gray-300">
            With more than a decade in the F&B industry, the SMASHBROS F&B Experience Group, originating from Kuala Lumpur Malaysia with 2 prime outlets in the heart of Bandar Utama. The vision is to expand to a minimum of 5 outlets within the next 2 years, and allow token holders to reap the rewards.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-8">
          <nav className="flex flex-wrap justify-center" role="tablist" aria-label="Property information tabs">
            {tabsData.map((tab) => {
              const IconComponent = tab.icon
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={activeTab === tab.id ? 0 : -1}
                  onClick={() => handleTabChange(tab.id)}
                  onKeyDown={(e) => handleKeyDown(e, tab.id)}
                  className={`flex items-center space-x-2 px-4 lg:px-6 py-3 mx-1 mb-2 rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 flex-1 lg:flex-none justify-center ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg transform scale-105'
                      : 'bg-gray-800 text-gray-300 hover:text-white hover:bg-gray-700 shadow-md hover:shadow-lg border border-gray-700'
                  }`}
                >
                  <IconComponent className="w-5 h-5" />
                  <span className="whitespace-nowrap">{tab.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="relative">
          {tabsData.map((tab) => (
            <div
              key={tab.id}
              id={`panel-${tab.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${tab.id}`}
              className={`transition-all duration-300 ${
                activeTab === tab.id
                  ? 'opacity-100 transform translate-y-0'
                  : 'opacity-0 transform translate-y-4 absolute inset-0 pointer-events-none'
              }`}
            >
              <Carousel slides={tab.slides} />
            </div>
          ))}
        </div>

        {/* Additional Info */}
      </div>
    </section>
  )
}