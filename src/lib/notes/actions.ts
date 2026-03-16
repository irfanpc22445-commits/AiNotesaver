'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getNotes(searchQuery: string = '', sortBy: 'latest' | 'oldest' = 'latest') {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return []

  let query = supabase
    .from('notes')
    .select('*')
    .eq('user_id', user.id)

  if (searchQuery) {
    query = query.or(`title.ilike.%${searchQuery}%,content.ilike.%${searchQuery}%`)
  }

  // Multi-level sort: Favorites first, then by date
  query = query.order('favorite', { ascending: false })
               .order('updated_at', { ascending: sortBy === 'oldest' })

  const { data, error } = await query

  if (error) {
    console.error('Error fetching notes:', error)
    throw new Error(`Failed to fetch notes: ${error.message}`)
  }

  return data
}

export async function createNote() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Not authenticated')

  const { data, error } = await supabase
    .from('notes')
    .insert({
      user_id: user.id,
      title: 'Untitled Note',
      content: '',
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating note:', error)
    throw new Error(`Failed to create note: ${error.message}`)
  }

  revalidatePath('/dashboard')
  return data
}

export async function deleteNote(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('notes').delete().eq('id', id)

  if (error) {
    console.error('Error deleting note:', error)
    throw new Error(`Failed to delete note: ${error.message}`)
  }

  revalidatePath('/dashboard')
}

export async function updateNote(id: string, updates: { title?: string; content?: string }) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('notes')
    .update(updates)
    .eq('id', id)

  if (error) {
    console.error('Error updating note:', error)
    throw new Error(`Failed to update note: ${error.message}`)
  }

  revalidatePath('/dashboard')
}

export async function toggleFavorite(id: string, favorite: boolean) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('notes')
    .update({ favorite })
    .eq('id', id)

  if (error) {
    console.error('Error toggling favorite:', error)
    throw new Error(`Failed to update favorite status: ${error.message}`)
  }

  revalidatePath('/dashboard')
}
