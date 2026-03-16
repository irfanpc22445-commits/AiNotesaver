'use client'

import { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { NoteCard } from '@/components/notes/note-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Plus, 
  Search, 
  Loader2, 
  LogOut, 
  Edit3,
  SortAsc,
  SortDesc,
  LayoutGrid,
  Star,
  Clock,
  FileDown,
  Upload
} from 'lucide-react'
import { getNotes, createNote, deleteNote } from '@/lib/notes/actions'
import { signOut } from '@/lib/auth/actions'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'
import { ModeToggle } from '@/components/mode-toggle'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'
import { ImportNotes } from '@/components/notes/import-notes'

export default function DashboardPage() {
  const router = useRouter()
  const [notes, setNotes] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<'latest' | 'oldest'>('latest')
  const [filter, setFilter] = useState<'all' | 'favorites' | 'recent'>('all')
  const [loading, setLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [isImportOpen, setIsImportOpen] = useState(false)

  const fetchNotes = async () => {
    try {
      const data = await getNotes(search, sort)
      setNotes(data)
    } catch (error) {
      console.error(error)
      toast.error('Failed to fetch notes')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotes()
  }, [search, sort])

  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      const matchesSearch = note.title.toLowerCase().includes(search.toLowerCase()) || 
                          note.content.toLowerCase().includes(search.toLowerCase())
      
      if (filter === 'favorites') return matchesSearch && note.favorite
      if (filter === 'recent') {
        const oneDayAgo = new Date()
        oneDayAgo.setDate(oneDayAgo.getDate() - 1)
        return matchesSearch && new Date(note.updated_at) > oneDayAgo
      }
      return matchesSearch
    })
  }, [notes, search, filter])

  const favoriteNotes = useMemo(() => filteredNotes.filter(n => n.favorite), [filteredNotes])
  const recentNotes = useMemo(() => filteredNotes.filter(n => !n.favorite), [filteredNotes])

  const handleCreateNote = async () => {
    if (isCreating) return
    try {
      setIsCreating(true)
      const newNote = await createNote()
      toast.success('Note created!')
      router.push(`/editor/${newNote.id}`)
    } catch (error: any) {
      toast.error(error.message || 'Failed to create note')
      setIsCreating(false)
    }
  }

  const handleDeleteNote = async (id: string) => {
    try {
      await deleteNote(id)
      setNotes(notes.filter(n => n.id !== id))
      toast.success('Note deleted')
    } catch (error) {
      toast.error('Failed to delete note')
    }
  }

  const handleSignOut = async () => {
    await signOut()
    router.push('/')
  }

  // Keyboard shortcut Ctrl+N
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault()
        handleCreateNote()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isCreating])

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950 font-sans pb-20">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 w-full border-b bg-white/80 dark:bg-gray-950/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push('/')}>
            <div className="p-1.5 bg-primary rounded-lg shadow-lg shadow-primary/20">
              <Edit3 className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl hidden sm:inline-block tracking-tight text-gray-900 dark:text-white">Notes Saver</span>
          </div>

          <div className="flex-1 max-w-xl relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-gray-400 z-10" />
            <Input 
              placeholder="Search everything... (Ctrl+N for new)" 
              className="pl-10 bg-gray-100/70 dark:bg-gray-900/70 border-none rounded-xl focus-visible:ring-1 focus-visible:ring-primary h-10 transition-all font-medium"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2 mr-2">
              <Button 
                variant="ghost" 
                size="sm" 
                className="rounded-lg h-9 gap-2 text-gray-500 font-semibold" 
                onClick={() => setIsImportOpen(true)}
              >
                <Upload className="h-4 w-4" /> Import
              </Button>
            </div>
            
            <Button 
              onClick={handleCreateNote} 
              disabled={isCreating}
              className="rounded-xl px-4 hidden sm:flex items-center gap-2 shadow-sm font-bold active:scale-95 transition-transform"
            >
              {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              New Note
            </Button>
            
            <div className="w-px h-6 bg-gray-200 dark:bg-gray-800 mx-1 hidden sm:block" />
            
            <ModeToggle />
            
            <DropdownMenu>
              <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "rounded-full h-10 w-10 border border-gray-100 dark:border-gray-800 overflow-hidden cursor-pointer shadow-sm")}>
                <div className="h-full w-full bg-gradient-to-tr from-primary to-primary/60 flex items-center justify-center text-white font-black text-xs">
                  UN
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 border-gray-200 dark:border-gray-800 shadow-2xl mt-2">
                <DropdownMenuItem onClick={() => router.push('/settings')} className="rounded-xl py-2 cursor-pointer font-medium mb-1">
                   Settings
                </DropdownMenuItem>
                <div className="h-px bg-gray-100 dark:bg-gray-800 my-1 mx-2" />
                <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive focus:bg-destructive/10 rounded-xl py-2 cursor-pointer font-medium">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Filters and Search Info */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 gap-4">
          <div className="flex items-center gap-4 bg-white dark:bg-gray-900 p-1.5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
            <Button 
              variant={filter === 'all' ? 'default' : 'ghost'} 
              size="sm" 
              onClick={() => setFilter('all')}
              className={cn("rounded-lg font-bold px-4 h-9", filter !== 'all' && "text-gray-500")}
            >
              All Notes
            </Button>
            <Button 
              variant={filter === 'favorites' ? 'default' : 'ghost'} 
              size="sm" 
              onClick={() => setFilter('favorites')}
              className={cn("rounded-lg font-bold px-4 h-9 gap-2", filter !== 'favorites' && "text-gray-500")}
            >
              <Star className={cn("h-4 w-4", filter === 'favorites' && "fill-current")} />
              Favorites
            </Button>
            <Button 
              variant={filter === 'recent' ? 'default' : 'ghost'} 
              size="sm" 
              onClick={() => setFilter('recent')}
              className={cn("rounded-lg font-bold px-4 h-9 gap-2", filter !== 'recent' && "text-gray-500")}
            >
              <Clock className="h-4 w-4" />
              Recently Edited
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="rounded-xl h-9 text-xs font-bold border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 gap-2 hover:bg-gray-50 transition-colors"
              onClick={() => setSort(sort === 'latest' ? 'oldest' : 'latest')}
            >
              {sort === 'latest' ? <SortDesc className="h-4 w-4" /> : <SortAsc className="h-4 w-4" />}
              {sort === 'latest' ? 'Newest First' : 'Oldest First'}
            </Button>
          </div>
        </div>

        {/* Content Sections */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <Skeleton key={i} className="h-[220px] w-full rounded-2xl" />
            ))}
          </div>
        ) : filteredNotes.length > 0 ? (
          <div className="space-y-12">
            {/* Favorites Section */}
            {filter === 'all' && favoriteNotes.length > 0 && (
              <section className="space-y-6">
                <div className="flex items-center gap-2 px-1">
                  <Star className="h-5 w-5 text-yellow-500 fill-current" />
                  <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight">Pinned Favorites</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {favoriteNotes.map((note) => (
                    <motion.div
                      key={note.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="h-full"
                    >
                      <NoteCard note={note} onDelete={handleDeleteNote} />
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {/* Other Notes Section */}
            <section className="space-y-6">
              <div className="flex items-center gap-2 px-1">
                <Clock className="h-5 w-5 text-primary" />
                <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight">
                  {filter === 'favorites' ? 'Your Favorites' : (favoriteNotes.length > 0 ? 'Other Notes' : 'All My Notes')}
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <AnimatePresence mode="popLayout">
                  {(filter === 'favorites' ? favoriteNotes : recentNotes).map((note) => (
                    <motion.div
                      key={note.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                      className="h-full"
                    >
                      <NoteCard note={note} onDelete={handleDeleteNote} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </section>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-32 text-center"
          >
            <div className="p-8 bg-gray-100 dark:bg-gray-900 rounded-[2.5rem] mb-6 text-gray-300 dark:text-gray-700 shadow-inner">
              <Edit3 className="h-16 w-16" />
            </div>
            <h3 className="text-2xl font-black mb-3 text-gray-900 dark:text-white">Nothing to show yet</h3>
            <p className="text-gray-500 max-w-xs mb-8 font-medium">
              {search ? `Searching for "${search}" yielded no results. Try a different query or clear filters.` : "Start your creative journey by making your first note today."}
            </p>
            {!search && (
              <Button onClick={handleCreateNote} className="rounded-2xl px-10 h-14 text-lg font-black shadow-xl shadow-primary/20 active:scale-95 transition-all">
                <Plus className="h-6 w-6 mr-3" /> Create First Note
              </Button>
            )}
          </motion.div>
        )}
      </main>

      {/* Improved Mobile Fab */}
      <Button 
        onClick={handleCreateNote}
        disabled={isCreating}
        className="fixed bottom-8 right-8 sm:hidden h-16 w-16 rounded-full shadow-2xl flex items-center justify-center bg-primary text-white active:scale-90 transition-all border-4 border-white dark:border-gray-950"
      >
        {isCreating ? <Loader2 className="h-8 w-8 animate-spin" /> : <Plus className="h-8 w-8" />}
      </Button>

      <ImportNotes open={isImportOpen} onOpenChange={setIsImportOpen} />
    </div>
  )
}
