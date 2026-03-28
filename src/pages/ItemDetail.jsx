import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Heart, MapPin, Star, MessageCircle, Share2, ChevronRight } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'
import { getItemById, toggleFavorite, createConversation } from '../lib/supabase'

const ItemDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isFavorite, setIsFavorite] = useState(false)
  const [selectedImage, setSelectedImage] = useState(0)
  const [contactLoading, setContactLoading] = useState(false)

  useEffect(() => {
    fetchItem()
  }, [id])

  const fetchItem = async () => {
    setLoading(true)
    const { data, error } = await getItemById(id)
    
    if (!error && data) {
      setItem(data)
    }
    setLoading(false)
  }

  const handleFavorite = async () => {
    if (!user) {
      navigate('/auth')
      return
    }

    const { isFavorite: newState } = await toggleFavorite(user.id, item.id)
    setIsFavorite(newState)
  }

  const handleContact = async () => {
    if (!user) {
      navigate('/auth')
      return
    }

    setContactLoading(true)
    const { data, error } = await createConversation(
      item.id,
      user.id,
      item.owner_id
    )

    if (!error && data) {
      navigate(`/messages/${data.id}`)
    }
    setContactLoading(false)
  }

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: item.title,
        text: `Dai un'occhiata a ${item.title} su Rented!`,
        url: window.location.href
      })
    }
  }

  const conditionLabels = {
    'new': 'Nuovo',
    'like_new': 'Come nuovo',
    'good': 'Buone condizioni',
    'fair': 'Usato',
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="aspect-square bg-gray-100 rounded-2xl animate-pulse" />
        <div className="h-8 bg-gray-100 rounded animate-pulse" />
        <div className="h-4 bg-gray-100 rounded w-2/3 animate-pulse" />
      </div>
    )
  }

  if (!item) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-4">😕</div>
        <h3 className="font-medium text-gray-900 mb-1">Oggetto non trovato</h3>
        <Link to="/" className="text-rented-500 text-sm">
          Torna alla home
        </Link>
      </div>
    )
  }

  const images = item.images?.length ? item.images : ['/placeholder.jpg']
  const owner = item.profiles

  return (
    <div className="space-y-6 -mt-6 -mx-4">
      {/* Image Gallery */}
      <div className="relative">
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 z-10 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md"
        >
          <ArrowLeft size={20} />
        </button>

        <button
          onClick={handleShare}
          className="absolute top-4 right-16 z-10 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md"
        >
          <Share2 size={18} />
        </button>

        <button
          onClick={handleFavorite}
          className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md"
        >
          <Heart
            size={18}
            className={isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'}
          />
        </button>

        <div className="aspect-square bg-gray-100">
          <img
            src={images[selectedImage]}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex gap-2 p-4 overflow-x-auto">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setSelectedImage(i)}
                className={`w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-colors ${
                  selectedImage === i ? 'border-rented-500' : 'border-transparent'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="px-4 space-y-6">
        {/* Title & Price */}
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">
            {item.title}
          </h1>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-bold text-rented-600">
              {item.price_per_day} kr
            </span>
            <span className="text-gray-500">/ giorno</span>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-100 rounded-full text-sm text-gray-700">
            <MapPin size={14} />
            {item.location}
          </span>
          {item.condition && (
            <span className="px-3 py-1.5 bg-green-100 text-green-700 rounded-full text-sm">
              {conditionLabels[item.condition]}
            </span>
          )}
        </div>

        {/* Description */}
        <div>
          <h2 className="font-medium text-gray-900 mb-2">Descrizione</h2>
          <p className="text-gray-600 leading-relaxed">
            {item.description}
          </p>
        </div>

        {/* Rental Options */}
        {item.weekly_price && (
          <div>
            <h2 className="font-medium text-gray-900 mb-3">Opzioni noleggio</h2>
            <div className="space-y-2">
              <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
                <span className="text-gray-700">1 giorno</span>
                <span className="font-semibold">{item.price_per_day} kr</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-rented-50 rounded-xl border border-rented-200">
                <div>
                  <span className="text-gray-700">1 settimana</span>
                  <span className="ml-2 text-xs text-rented-600 font-medium">RISPARMIA 20%</span>
                </div>
                <span className="font-semibold text-rented-600">{item.weekly_price} kr</span>
              </div>
            </div>
          </div>
        )}

        {/* Owner Card */}
        {owner && (
          <Link
            to={`/profile/${owner.id}`}
            className="block p-4 bg-gray-50 rounded-2xl"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-rented-100 flex items-center justify-center overflow-hidden">
                {owner.avatar_url ? (
                  <img src={owner.avatar_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xl font-semibold text-rented-600">
                    {owner.full_name?.charAt(0)}
                  </span>
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{owner.full_name}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  <span>{owner.rating || '5.0'}</span>
                  <span>•</span>
                  <span>{owner.rentals_completed || 0} noleggi</span>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
          </Link>
        )}
      </div>

      {/* Fixed Bottom CTA */}
      <div className="fixed bottom-20 left-0 right-0 p-4 bg-white/80 backdrop-blur-lg border-t border-gray-100">
        <div className="max-w-lg mx-auto flex gap-3">
          <button
            onClick={handleContact}
            disabled={contactLoading || user?.id === item.owner_id}
            className="flex-1 btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <MessageCircle size={20} />
            {contactLoading ? 'Caricamento...' : 'Messaggio'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ItemDetail
