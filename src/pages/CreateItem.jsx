import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, X, Loader2 } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'
import { createItem, supabase } from '../lib/supabase'

const categories = [
  { id: 'bikes', label: 'Bici', emoji: '🚲' },
  { id: 'electronics', label: 'Elettronica', emoji: '📷' },
  { id: 'sports', label: 'Sport', emoji: '⚽' },
  { id: 'music', label: 'Musica', emoji: '🎸' },
  { id: 'tools', label: 'Attrezzi', emoji: '🔧' },
  { id: 'home', label: 'Casa', emoji: '🏠' },
  { id: 'outdoor', label: 'Outdoor', emoji: '⛺' },
  { id: 'other', label: 'Altro', emoji: '📦' },
]

const conditions = [
  { id: 'new', label: 'Nuovo' },
  { id: 'like_new', label: 'Come nuovo' },
  { id: 'good', label: 'Buone condizioni' },
  { id: 'fair', label: 'Usato' },
]

const CreateItem = () => {
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    condition: '',
    price_per_day: '',
    weekly_price: '',
    location: '',
  })
  const [images, setImages] = useState([])
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState({})

  if (!isAuthenticated) {
    navigate('/auth')
    return null
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }))
    }
  }

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (images.length + files.length > 5) {
      alert('Puoi caricare massimo 5 immagini')
      return
    }

    setUploading(true)
    
    for (const file of files) {
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}/${Date.now()}.${fileExt}`
      
      const { data, error } = await supabase.storage
        .from('items')
        .upload(fileName, file)

      if (!error) {
        const { data: { publicUrl } } = supabase.storage
          .from('items')
          .getPublicUrl(fileName)
        
        setImages(prev => [...prev, publicUrl])
      }
    }
    
    setUploading(false)
  }

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.title.trim()) newErrors.title = 'Inserisci un titolo'
    if (!formData.description.trim()) newErrors.description = 'Inserisci una descrizione'
    if (!formData.category) newErrors.category = 'Seleziona una categoria'
    if (!formData.condition) newErrors.condition = 'Seleziona le condizioni'
    if (!formData.price_per_day) newErrors.price_per_day = 'Inserisci il prezzo'
    if (!formData.location.trim()) newErrors.location = 'Inserisci la zona'
    if (images.length === 0) newErrors.images = 'Carica almeno una foto'
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validate()) return

    setSubmitting(true)

    const itemData = {
      ...formData,
      price_per_day: parseInt(formData.price_per_day),
      weekly_price: formData.weekly_price ? parseInt(formData.weekly_price) : null,
      images,
      owner_id: user.id,
      status: 'available'
    }

    const { data, error } = await createItem(itemData)

    if (error) {
      alert('Errore durante la pubblicazione')
    } else {
      navigate(`/item/${data.id}`)
    }

    setSubmitting(false)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">
          Pubblica un oggetto
        </h1>
        <p className="text-gray-500 mt-1">
          Condividi qualcosa che non usi tutti i giorni
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Images */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Foto (max 5)
          </label>
          <div className="flex gap-3 flex-wrap">
            {images.map((url, i) => (
              <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 w-6 h-6 bg-black/50 rounded-full flex items-center justify-center"
                >
                  <X size={14} className="text-white" />
                </button>
              </div>
            ))}
            
            {images.length < 5 && (
              <label className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-rented-500 transition-colors">
                {uploading ? (
                  <Loader2 size={24} className="text-gray-400 animate-spin" />
                ) : (
                  <>
                    <Camera size={24} className="text-gray-400" />
                    <span className="text-xs text-gray-500 mt-1">Aggiungi</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            )}
          </div>
          {errors.images && (
            <p className="text-red-500 text-sm mt-1">{errors.images}</p>
          )}
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Titolo
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="es. Bici da città Bianchi"
            className={`input ${errors.title ? 'border-red-500' : ''}`}
          />
          {errors.title && (
            <p className="text-red-500 text-sm mt-1">{errors.title}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Descrizione
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Descrivi l'oggetto, le sue condizioni e cosa include..."
            rows={4}
            className={`input resize-none ${errors.description ? 'border-red-500' : ''}`}
          />
          {errors.description && (
            <p className="text-red-500 text-sm mt-1">{errors.description}</p>
          )}
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categoria
          </label>
          <div className="grid grid-cols-4 gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleChange({ target: { name: 'category', value: cat.id } })}
                className={`p-3 rounded-xl text-center transition-all ${
                  formData.category === cat.id
                    ? 'bg-rented-500 text-white'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                <div className="text-xl mb-1">{cat.emoji}</div>
                <div className="text-xs font-medium">{cat.label}</div>
              </button>
            ))}
          </div>
          {errors.category && (
            <p className="text-red-500 text-sm mt-1">{errors.category}</p>
          )}
        </div>

        {/* Condition */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Condizioni
          </label>
          <div className="grid grid-cols-2 gap-2">
            {conditions.map((cond) => (
              <button
                key={cond.id}
                type="button"
                onClick={() => handleChange({ target: { name: 'condition', value: cond.id } })}
                className={`p-3 rounded-xl text-center transition-all ${
                  formData.condition === cond.id
                    ? 'bg-rented-500 text-white'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                <span className="text-sm font-medium">{cond.label}</span>
              </button>
            ))}
          </div>
          {errors.condition && (
            <p className="text-red-500 text-sm mt-1">{errors.condition}</p>
          )}
        </div>

        {/* Price */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Prezzo / giorno (kr)
            </label>
            <input
              type="number"
              name="price_per_day"
              value={formData.price_per_day}
              onChange={handleChange}
              placeholder="50"
              min="1"
              className={`input ${errors.price_per_day ? 'border-red-500' : ''}`}
            />
            {errors.price_per_day && (
              <p className="text-red-500 text-sm mt-1">{errors.price_per_day}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Prezzo / settimana (kr)
            </label>
            <input
              type="number"
              name="weekly_price"
              value={formData.weekly_price}
              onChange={handleChange}
              placeholder="280"
              min="1"
              className="input"
            />
            <p className="text-xs text-gray-500 mt-1">Opzionale, sconto settimanale</p>
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Zona
          </label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="es. Nørrebro, Copenhagen"
            className={`input ${errors.location ? 'border-red-500' : ''}`}
          />
          {errors.location && (
            <p className="text-red-500 text-sm mt-1">{errors.location}</p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full btn-primary flex items-center justify-center gap-2"
        >
          {submitting ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              Pubblicazione...
            </>
          ) : (
            'Pubblica oggetto'
          )}
        </button>
      </form>
    </div>
  )
}

export default CreateItem
