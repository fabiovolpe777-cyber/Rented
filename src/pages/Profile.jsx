import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Settings, LogOut, Star, MapPin, Calendar, Edit2 } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'
import { getUserItems, signOut, supabase } from '../lib/supabase'
import ItemCard from '../components/ItemCard'

const Profile = () => {
  const { userId } = useParams()
  const navigate = useNavigate()
  const { user, profile, isAuthenticated } = useAuth()
  
  const [profileData, setProfileData] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('listings')

  const isOwnProfile = !userId || userId === user?.id

  useEffect(() => {
    if (isOwnProfile) {
      if (!isAuthenticated) {
        navigate('/auth')
        return
      }
      setProfileData(profile)
      fetchUserItems(user.id)
    } else {
      fetchOtherProfile(userId)
      fetchUserItems(userId)
    }
  }, [userId, user, profile, isAuthenticated])

  const fetchOtherProfile = async (id) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single()

    if (!error && data) {
      setProfileData(data)
    }
    setLoading(false)
  }

  const fetchUserItems = async (id) => {
    setLoading(true)
    const { data, error } = await getUserItems(id)
    
    if (!error && data) {
      setItems(data)
    }
    setLoading(false)
  }

  const handleLogout = async () => {
    await signOut()
    navigate('/')
  }

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('it-IT', {
      month: 'long',
      year: 'numeric'
    })
  }

  if (loading && !profileData) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-gray-200 animate-pulse" />
          <div className="space-y-2">
            <div className="h-6 bg-gray-200 rounded w-32 animate-pulse" />
            <div className="h-4 bg-gray-200 rounded w-24 animate-pulse" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-rented-100 flex items-center justify-center overflow-hidden">
            {profileData?.avatar_url ? (
              <img src={profileData.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-2xl font-semibold text-rented-600">
                {profileData?.full_name?.charAt(0) || 'U'}
              </span>
            )}
          </div>
          
          <div>
            <h1 className="font-display text-xl font-bold text-gray-900">
              {profileData?.full_name || 'Utente'}
            </h1>
            
            <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
              {profileData?.rating && (
                <span className="flex items-center gap-1">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  {profileData.rating}
                </span>
              )}
              {profileData?.location && (
                <span className="flex items-center gap-1">
                  <MapPin size={14} />
                  {profileData.location}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
              <Calendar size={12} />
              Iscritto da {formatDate(profileData?.created_at)}
            </div>
          </div>
        </div>

        {isOwnProfile && (
          <div className="flex gap-2">
            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
              <Edit2 size={20} />
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
              <Settings size={20} />
            </button>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{items.length}</div>
          <div className="text-xs text-gray-500">Annunci</div>
        </div>
        <div className="bg-white rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">
            {profileData?.rentals_completed || 0}
          </div>
          <div className="text-xs text-gray-500">Noleggi</div>
        </div>
        <div className="bg-white rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">
            {profileData?.rating || '5.0'}
          </div>
          <div className="text-xs text-gray-500">Rating</div>
        </div>
      </div>

      {/* Bio */}
      {profileData?.bio && (
        <div className="bg-white rounded-xl p-4">
          <p className="text-gray-600 text-sm">{profileData.bio}</p>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('listings')}
          className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'listings'
              ? 'border-rented-500 text-rented-600'
              : 'border-transparent text-gray-500'
          }`}
        >
          Annunci ({items.length})
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'reviews'
              ? 'border-rented-500 text-rented-600'
              : 'border-transparent text-gray-500'
          }`}
        >
          Recensioni
        </button>
      </div>

      {/* Content */}
      {activeTab === 'listings' && (
        <>
          {items.length > 0 ? (
            <div className="grid grid-cols-2 gap-4">
              {items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">📦</div>
              <h3 className="font-medium text-gray-900 mb-1">Nessun annuncio</h3>
              {isOwnProfile && (
                <button
                  onClick={() => navigate('/create')}
                  className="text-rented-500 text-sm"
                >
                  Pubblica il tuo primo oggetto
                </button>
              )}
            </div>
          )}
        </>
      )}

      {activeTab === 'reviews' && (
        <div className="text-center py-12">
          <div className="text-4xl mb-4">⭐</div>
          <h3 className="font-medium text-gray-900 mb-1">Nessuna recensione</h3>
          <p className="text-sm text-gray-500">
            Le recensioni appariranno dopo i primi noleggi
          </p>
        </div>
      )}

      {/* Logout Button */}
      {isOwnProfile && (
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 p-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
        >
          <LogOut size={18} />
          <span>Esci</span>
        </button>
      )}
    </div>
  )
}

export default Profile
