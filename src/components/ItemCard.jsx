import { Link } from 'react-router-dom'
import { Heart, MapPin } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../lib/AuthContext'
import { toggleFavorite } from '../lib/supabase'

const ItemCard = ({ item, onFavoriteToggle }) => {
  const { user } = useAuth()
  const [isFavorite, setIsFavorite] = useState(item.is_favorite || false)
  const [isAnimating, setIsAnimating] = useState(false)

  const handleFavorite = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!user) return

    setIsAnimating(true)
    const { isFavorite: newState, error } = await toggleFavorite(user.id, item.id)
    
    if (!error) {
      setIsFavorite(newState)
      onFavoriteToggle?.(item.id, newState)
    }
    
    setTimeout(() => setIsAnimating(false), 300)
  }

  const mainImage = item.images?.[0] || '/placeholder.jpg'
  const conditionColors = {
    'new': 'bg-green-100 text-green-700',
    'like_new': 'bg-emerald-100 text-emerald-700',
    'good': 'bg-blue-100 text-blue-700',
    'fair': 'bg-amber-100 text-amber-700',
  }
  const conditionLabels = {
    'new': 'Nuovo',
    'like_new': 'Come nuovo',
    'good': 'Buone condizioni',
    'fair': 'Usato',
  }

  return (
    <Link to={`/item/${item.id}`} className="block">
      <div className="card overflow-hidden group">
        {/* Image */}
        <div className="relative aspect-square bg-gray-100 overflow-hidden">
          <img
            src={mainImage}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          
          {/* Favorite Button */}
          {user && (
            <button
              onClick={handleFavorite}
              className={`absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-md transition-transform ${
                isAnimating ? 'scale-125' : ''
              }`}
            >
              <Heart
                size={18}
                className={isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'}
              />
            </button>
          )}

          {/* Condition Badge */}
          {item.condition && (
            <span className={`absolute bottom-3 left-3 px-2 py-1 rounded-full text-xs font-medium ${conditionColors[item.condition] || 'bg-gray-100 text-gray-700'}`}>
              {conditionLabels[item.condition] || item.condition}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-3">
          <h3 className="font-medium text-gray-900 truncate">{item.title}</h3>
          
          <div className="flex items-center gap-1 mt-1 text-gray-500">
            <MapPin size={14} />
            <span className="text-sm truncate">{item.location}</span>
          </div>

          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-lg font-bold text-rented-600">{item.price_per_day} kr</span>
            <span className="text-sm text-gray-500">/ giorno</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default ItemCard
