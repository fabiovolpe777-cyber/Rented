import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Auth helpers
export const signUp = async (email, password, fullName) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName
      }
    }
  })
  return { data, error }
}

export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })
  return { data, error }
}

export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  return { error }
}

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

// Items helpers
export const getItems = async (filters = {}) => {
  let query = supabase
    .from('items')
    .select(`
      *,
      profiles:owner_id (
        id,
        full_name,
        avatar_url,
        rating
      )
    `)
    .eq('status', 'available')
    .order('created_at', { ascending: false })

  if (filters.category && filters.category !== 'all') {
    query = query.eq('category', filters.category)
  }

  if (filters.search) {
    query = query.ilike('title', `%${filters.search}%`)
  }

  if (filters.location) {
    query = query.ilike('location', `%${filters.location}%`)
  }

  const { data, error } = await query
  return { data, error }
}

export const getItemById = async (id) => {
  const { data, error } = await supabase
    .from('items')
    .select(`
      *,
      profiles:owner_id (
        id,
        full_name,
        avatar_url,
        rating,
        rentals_completed
      )
    `)
    .eq('id', id)
    .single()
  return { data, error }
}

export const createItem = async (item) => {
  const { data, error } = await supabase
    .from('items')
    .insert([item])
    .select()
    .single()
  return { data, error }
}

export const getUserItems = async (userId) => {
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .eq('owner_id', userId)
    .order('created_at', { ascending: false })
  return { data, error }
}

// Messages helpers
export const getConversations = async (userId) => {
  const { data, error } = await supabase
    .from('conversations')
    .select(`
      *,
      item:item_id (
        id,
        title,
        images
      ),
      participant1:participant_1 (
        id,
        full_name,
        avatar_url
      ),
      participant2:participant_2 (
        id,
        full_name,
        avatar_url
      ),
      messages (
        id,
        text,
        created_at,
        sender_id
      )
    `)
    .or(`participant_1.eq.${userId},participant_2.eq.${userId}`)
    .order('updated_at', { ascending: false })
  return { data, error }
}

export const getMessages = async (conversationId) => {
  const { data, error } = await supabase
    .from('messages')
    .select(`
      *,
      sender:sender_id (
        id,
        full_name,
        avatar_url
      )
    `)
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
  return { data, error }
}

export const sendMessage = async (conversationId, senderId, text) => {
  const { data, error } = await supabase
    .from('messages')
    .insert([{
      conversation_id: conversationId,
      sender_id: senderId,
      text
    }])
    .select()
    .single()
  
  // Update conversation's updated_at
  if (!error) {
    await supabase
      .from('conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversationId)
  }

  return { data, error }
}

export const createConversation = async (itemId, participant1, participant2) => {
  // Check if conversation already exists
  const { data: existing } = await supabase
    .from('conversations')
    .select('id')
    .eq('item_id', itemId)
    .or(`and(participant_1.eq.${participant1},participant_2.eq.${participant2}),and(participant_1.eq.${participant2},participant_2.eq.${participant1})`)
    .single()

  if (existing) {
    return { data: existing, error: null }
  }

  const { data, error } = await supabase
    .from('conversations')
    .insert([{
      item_id: itemId,
      participant_1: participant1,
      participant_2: participant2
    }])
    .select()
    .single()
  return { data, error }
}

// Favorites helpers
export const toggleFavorite = async (userId, itemId) => {
  const { data: existing } = await supabase
    .from('favorites')
    .select('id')
    .eq('user_id', userId)
    .eq('item_id', itemId)
    .single()

  if (existing) {
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('id', existing.id)
    return { isFavorite: false, error }
  } else {
    const { error } = await supabase
      .from('favorites')
      .insert([{ user_id: userId, item_id: itemId }])
    return { isFavorite: true, error }
  }
}

export const getUserFavorites = async (userId) => {
  const { data, error } = await supabase
    .from('favorites')
    .select(`
      *,
      item:item_id (
        *,
        profiles:owner_id (
          id,
          full_name,
          avatar_url
        )
      )
    `)
    .eq('user_id', userId)
  return { data, error }
}
