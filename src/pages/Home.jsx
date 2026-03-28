import { useState, useEffect } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import ItemCard from '../components/ItemCard'
import { getItems } from '../lib/supabase'

const categories = [
  { id: 'all', label: 'Tutti', emoji: '✨' },
  { id: 'bikes', label: 'Bici', emoji: '🚲' },
  { id: 'electronics', label: 'Elettronica', emoji: '📷' },
  { id: 'sports', label: 'Sport', emoji: '⚽' },
  { id: 'music', label: 'Musica', emoji: '🎸' },
  { id: 'tools', label: 'Attrezzi', emoji: '🔧' },
  { id: 'home', label: 'Casa', emoji: '🏠' },
  { id: 'outdoor', label: 'Outdoor', emoji: '⛺' },
]

const Home = () => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  useEffect(() => {
    fetchItems()
  }, [selectedCategory, searchQuery])

  const fetchItems = async () => {
    setLoading(true)
    const { data, error } = await getItems({
      category: selectedCategory,
      search: searchQuery
    })
    
    if (!error && data) {
      setItems(data)
    }
    setLoading(false)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    fetchItems()
  }

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-rented-500 to-rented-600 rounded-3xl p-6 text-white overflow-hidden">
        <div className="relative z-10">
          <h1 className="font-display text-2xl font-bold mb-2">
            Noleggia quello che ti serve
          </h1>
          <p className="text-white/80 text-sm">
            Bici, fotocamere, attrezzi e molto altro nella tua città
          </p>
        </div>
        <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full" />
        <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full" />
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Cerca bici, trapano, fotocamera..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input pl-12 pr-12"
        />
        <button
          type="button"
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <SlidersHorizontal size={20} />
        </button>
      </form>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`category-pill flex items-center gap-2 whitespace-nowrap ${
              selectedCategory === cat.id
                ? 'category-pill-active'
                : 'category-pill-inactive'
            }`}
          >
            <span>{cat.emoji}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Items Grid */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card overflow-hidden">
              <div className="aspect-square bg-gray-100 animate-pulse" />
              <div className="p-3 space-y-2">
                <div className="h-4 bg-gray-100 rounded animate-pulse" />
                <div className="h-3 bg-gray-100 rounded w-2/3 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-2 gap-4">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-4xl mb-4">🔍</div>
          <h3 className="font-medium text-gray-900 mb-1">Nessun risultato</h3>
          <p className="text-sm text-gray-500">
            Prova a cercare qualcos'altro o cambia categoria
          </p>
        </div>
      )}
    </div>
  )
}

export default Home
