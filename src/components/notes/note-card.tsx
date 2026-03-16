'use client'

import { useState } from 'react'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { format } from 'date-fns'
import { MoreVertical, Trash2, Star, Clock } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { deleteNote, toggleFavorite } from '@/lib/notes/actions'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface NoteCardProps {
  note: {
    id: string
    title: string
    content: string
    created_at: string
    updated_at: string
    favorite: boolean
  }
  onDelete: (id: string) => void
}

export function NoteCard({ note, onDelete }: NoteCardProps) {
  const router = useRouter()
  const [isFavorite, setIsFavorite] = useState(note.favorite)
  const [isDeleting, setIsDeleting] = useState(false)

  // Strip HTML tags for preview if content is TipTap HTML
  const plainText = note.content.replace(/<[^>]*>/g, '')
  const preview = plainText.length > 100 ? plainText.substring(0, 100) + '...' : plainText

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      const nextState = !isFavorite
      setIsFavorite(nextState)
      await toggleFavorite(note.id, nextState)
      toast.success(nextState ? 'Added to favorites' : 'Removed from favorites')
    } catch (err) {
      setIsFavorite(!isFavorite) // Revert
      toast.error('Failed to update favorite')
    }
  }

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (confirm('Delete this note?')) {
      setIsDeleting(true)
      onDelete(note.id)
    }
  }

  return (
    <Card 
      className={cn(
        "group relative flex flex-col hover:shadow-xl transition-all duration-300 border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden cursor-pointer bg-white dark:bg-gray-950 h-[220px]",
        isDeleting && "opacity-50 scale-95"
      )}
      onClick={() => router.push(`/editor/${note.id}`)}
    >
      <CardHeader className="p-5 pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg font-bold line-clamp-1 group-hover:text-primary transition-colors pr-8">
            {note.title || 'Untitled'}
          </CardTitle>
          
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "absolute top-4 right-12 h-8 w-8 rounded-full z-10 opacity-0 group-hover:opacity-100 transition-opacity",
              isFavorite ? "text-yellow-500 opacity-100" : "text-gray-400"
            )}
            onClick={handleToggleFavorite}
          >
            <Star className={cn("h-4 w-4", isFavorite && "fill-current")} />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger className="absolute top-4 right-4 h-8 w-8 rounded-full z-10 opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 mb-2 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800">
              <MoreVertical className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40 rounded-xl">
              <DropdownMenuItem 
                className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                onClick={handleDelete}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      <CardContent className="px-5 py-0 flex-1 overflow-hidden">
        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-3 leading-relaxed">
          {preview || <span className="italic opacity-30">No content yet...</span>}
        </p>
      </CardContent>

      <CardFooter className="p-5 pt-2 flex items-center justify-between mt-auto bg-gray-50/50 dark:bg-gray-900/20 border-t border-transparent group-hover:border-gray-100 dark:group-hover:border-gray-800 transition-colors">
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
          <Clock className="h-3 w-3" />
          {format(new Date(note.updated_at), 'MMM d')}
        </div>
        {isFavorite && (
          <div className="px-2 py-0.5 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-500 text-[9px] font-bold uppercase tracking-tighter">
            Favorite
          </div>
        )}
      </CardFooter>
    </Card>
  )
}
