import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Send, Image as ImageIcon } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'
import { getConversations, getMessages, sendMessage, supabase } from '../lib/supabase'

const Messages = () => {
  const { conversationId } = useParams()
  const { user } = useAuth()
  
  const [conversations, setConversations] = useState([])
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [activeConversation, setActiveConversation] = useState(null)
  
  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (user) {
      fetchConversations()
    }
  }, [user])

  useEffect(() => {
    if (conversationId) {
      fetchMessages(conversationId)
      subscribeToMessages(conversationId)
    }
  }, [conversationId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const fetchConversations = async () => {
    setLoading(true)
    const { data, error } = await getConversations(user.id)
    
    if (!error && data) {
      setConversations(data)
      
      if (conversationId) {
        const active = data.find(c => c.id === conversationId)
        setActiveConversation(active)
      }
    }
    setLoading(false)
  }

  const fetchMessages = async (convId) => {
    const { data, error } = await getMessages(convId)
    
    if (!error && data) {
      setMessages(data)
    }
  }

  const subscribeToMessages = (convId) => {
    const subscription = supabase
      .channel(`messages:${convId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${convId}`
      }, (payload) => {
        setMessages(prev => [...prev, payload.new])
      })
      .subscribe()

    return () => subscription.unsubscribe()
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || sending) return

    setSending(true)
    const { error } = await sendMessage(conversationId, user.id, newMessage.trim())
    
    if (!error) {
      setNewMessage('')
    }
    setSending(false)
  }

  const getOtherUser = (conversation) => {
    if (!conversation) return null
    return conversation.participant_1?.id === user.id 
      ? conversation.participant2 
      : conversation.participant1
  }

  const formatTime = (timestamp) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) {
      return date.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
    } else if (diffDays === 1) {
      return 'Ieri'
    } else if (diffDays < 7) {
      return date.toLocaleDateString('it-IT', { weekday: 'short' })
    } else {
      return date.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })
    }
  }

  // Conversation List View
  if (!conversationId) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-2xl font-bold text-gray-900">
          Messaggi
        </h1>

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex gap-3 p-4 bg-white rounded-xl animate-pulse">
                <div className="w-12 h-12 bg-gray-200 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : conversations.length > 0 ? (
          <div className="space-y-2">
            {conversations.map((conv) => {
              const otherUser = getOtherUser(conv)
              const lastMessage = conv.messages?.[conv.messages.length - 1]
              
              return (
                <Link
                  key={conv.id}
                  to={`/messages/${conv.id}`}
                  className="flex gap-3 p-4 bg-white rounded-xl hover:bg-gray-50 transition-colors"
                >
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-full bg-rented-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {otherUser?.avatar_url ? (
                      <img src={otherUser.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-medium text-rented-600">
                        {otherUser?.full_name?.charAt(0) || '?'}
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h3 className="font-medium text-gray-900 truncate">
                        {otherUser?.full_name || 'Utente'}
                      </h3>
                      {lastMessage && (
                        <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                          {formatTime(lastMessage.created_at)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 truncate">
                      {conv.item?.title}
                    </p>
                    {lastMessage && (
                      <p className="text-sm text-gray-600 truncate mt-1">
                        {lastMessage.sender_id === user.id && 'Tu: '}
                        {lastMessage.text}
                      </p>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">💬</div>
            <h3 className="font-medium text-gray-900 mb-1">Nessun messaggio</h3>
            <p className="text-sm text-gray-500">
              Contatta qualcuno per iniziare una conversazione
            </p>
          </div>
        )}
      </div>
    )
  }

  // Chat View
  const otherUser = getOtherUser(activeConversation)

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-gray-100">
        <Link to="/messages" className="p-2 -ml-2 hover:bg-gray-100 rounded-full">
          <ArrowLeft size={20} />
        </Link>
        
        <div className="w-10 h-10 rounded-full bg-rented-100 flex items-center justify-center overflow-hidden">
          {otherUser?.avatar_url ? (
            <img src={otherUser.avatar_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="font-medium text-rented-600">
              {otherUser?.full_name?.charAt(0) || '?'}
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h2 className="font-medium text-gray-900 truncate">
            {otherUser?.full_name || 'Utente'}
          </h2>
          <p className="text-xs text-gray-500 truncate">
            {activeConversation?.item?.title}
          </p>
        </div>
      </div>

      {/* Item Preview */}
      {activeConversation?.item && (
        <Link 
          to={`/item/${activeConversation.item.id}`}
          className="flex items-center gap-3 px-4 py-3 bg-gray-50 border-b border-gray-100"
        >
          <div className="w-12 h-12 rounded-lg bg-gray-200 overflow-hidden">
            {activeConversation.item.images?.[0] && (
              <img 
                src={activeConversation.item.images[0]} 
                alt="" 
                className="w-full h-full object-cover" 
              />
            )}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900 truncate">
              {activeConversation.item.title}
            </p>
            <p className="text-xs text-gray-500">Tocca per vedere i dettagli</p>
          </div>
        </Link>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg) => {
          const isOwn = msg.sender_id === user.id
          
          return (
            <div
              key={msg.id}
              className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${
                  isOwn
                    ? 'bg-rented-500 text-white rounded-br-md'
                    : 'bg-gray-100 text-gray-900 rounded-bl-md'
                }`}
              >
                <p className="text-sm">{msg.text}</p>
                <p className={`text-xs mt-1 ${isOwn ? 'text-white/70' : 'text-gray-500'}`}>
                  {formatTime(msg.created_at)}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form 
        onSubmit={handleSend}
        className="flex items-center gap-3 px-4 py-3 border-t border-gray-100 bg-white"
      >
        <button 
          type="button"
          className="p-2 text-gray-400 hover:text-gray-600"
        >
          <ImageIcon size={22} />
        </button>
        
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Scrivi un messaggio..."
          className="flex-1 px-4 py-2.5 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-rented-500/20"
        />
        
        <button
          type="submit"
          disabled={!newMessage.trim() || sending}
          className="p-2.5 bg-rented-500 text-white rounded-full disabled:opacity-50"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  )
}

export default Messages
