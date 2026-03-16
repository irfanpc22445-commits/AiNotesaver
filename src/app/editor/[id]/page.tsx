'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  ChevronLeft, 
  Trash2, 
  Loader2, 
  Check, 
  CloudUpload,
  AlertCircle,
  Star,
  FileDown,
  FileText,
  ClipboardIcon,
  Download,
  Sparkles,
  Wand2,
  ListChecks,
  Tag
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuGroup,
} from '@/components/ui/dropdown-menu'
import { createClient } from '@/lib/supabase/client'
import { updateNote, deleteNote, toggleFavorite } from '@/lib/notes/actions'
import { summarizeNote, generateAiBullets, extractAiTopics } from '@/lib/ai/actions'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'
import dynamic from 'next/dynamic'

const Editor = dynamic(() => import('@/components/editor/editor').then(mod => mod.Editor), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col gap-4 animate-pulse">
      <div className="h-12 w-full bg-gray-100 dark:bg-gray-800 rounded-xl" />
      <div className="h-[500px] w-full bg-gray-50 dark:bg-gray-900 rounded-2xl" />
    </div>
  )
})

// Simple debounce implementation
function debounce<T extends (...args: any[]) => any>(func: T, wait: number) {
  let timeout: NodeJS.Timeout
  return function(this: any, ...args: Parameters<T>) {
    const context = this
    clearTimeout(timeout)
    timeout = setTimeout(() => func.apply(context, args), wait)
  }
}

export default function EditorPage() {
  const router = useRouter()
  const { id } = useParams() as { id: string }
  const [note, setNote] = useState<any>(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [isAiLoading, setIsAiLoading] = useState(false)

  const handleAiSummarize = async () => {
    if (!content) return
    setIsAiLoading(true)
    try {
      const summary = await summarizeNote(content)
      const newContent = `${content}<br/><br/><strong>AI Summary:</strong><br/>${summary}`
      setContent(newContent)
      debouncedSave(title, newContent)
      toast.success('Summary generated!')
    } catch (err) {
      toast.error('AI summarization failed')
    } finally {
      setIsAiLoading(false)
    }
  }

  const handleAiBullets = async () => {
    if (!content) return
    setIsAiLoading(true)
    try {
      const bullets = await generateAiBullets(content)
      const newContent = `${content}<br/><br/><strong>Key Takeaways:</strong><br/>${bullets}`
      setContent(newContent)
      debouncedSave(title, newContent)
      toast.success('Key points extracted!')
    } catch (err) {
      toast.error('AI bullet generation failed')
    } finally {
      setIsAiLoading(false)
    }
  }

  const handleAiTopics = async () => {
    if (!content) return
    setIsAiLoading(true)
    try {
      const topics = await extractAiTopics(content)
      const newContent = `${content}<br/><br/><strong>Suggested Topics:</strong> ${topics}`
      setContent(newContent)
      debouncedSave(title, newContent)
      toast.success('Topics extracted!')
    } catch (err) {
      toast.error('AI topic extraction failed')
    } finally {
      setIsAiLoading(false)
    }
  }

  const handleExportTxt = () => {
    const plainText = content.replace(/<[^>]*>/g, '') // Strip HTML
    const blob = new Blob([`${title}\n\n${plainText}`], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${title || 'untitled'}.txt`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Note exported as TXT')
  }

  const handleExportPdf = async () => {
    try {
      toast.info('Preparing PDF...')
      const jsPDF = (await import('jspdf')).jsPDF
      const html2canvas = (await import('html2canvas')).default

      // Create a hidden iframe for ultimate isolation
      const iframe = document.createElement('iframe')
      iframe.style.position = 'fixed'
      iframe.style.left = '-9999px'
      iframe.style.top = '0'
      iframe.style.width = '800px'
      iframe.style.height = '1000px' // Enough height for initial render
      document.body.appendChild(iframe)

      const iframeDoc = iframe.contentWindow?.document
      if (!iframeDoc) throw new Error('Could not access iframe document')

      // Simple HTML template with NO external CSS (especially no Tailwind/oklch)
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { 
                margin: 0; 
                padding: 60px; 
                font-family: Arial, sans-serif; 
                color: #000000; 
                background-color: #ffffff;
                line-height: 1.6;
              }
              h1 { 
                font-size: 32px; 
                margin-bottom: 24px; 
                border-bottom: 1px solid #eeeeee; 
                padding-bottom: 12px;
                color: #000000;
              }
              p { margin-bottom: 1em; color: #333333; }
              code { background: #f4f4f4; padding: 2px 4px; border-radius: 4px; }
              pre { background: #f4f4f4; padding: 15px; border-radius: 8px; overflow-x: auto; }
              blockquote { border-left: 4px solid #ddd; padding-left: 15px; color: #666; font-style: italic; }
              ul, ol { margin-bottom: 1em; padding-left: 20px; }
            </style>
          </head>
          <body>
            <h1>${title || 'Untitled Note'}</h1>
            <div id="content-container">${content}</div>
          </body>
        </html>
      `

      iframeDoc.open()
      iframeDoc.write(htmlContent)
      iframeDoc.close()

      // Wait a bit for the iframe to render
      await new Promise(resolve => setTimeout(resolve, 500))

      const container = iframeDoc.documentElement
      const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false
      })

      const imgData = canvas.toDataURL('image/jpeg', 1.0)
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'px',
        format: [canvas.width / 2, canvas.height / 2]
      })

      pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width / 2, canvas.height / 2)
      pdf.save(`${title || 'untitled'}.pdf`)
      
      // Cleanup
      document.body.removeChild(iframe)
      toast.success('Note exported as PDF')
    } catch (err) {
      console.error('PDF Generation Error:', err)
      toast.error('Failed to generate PDF. Isolation strategy failed.')
    }
  }

  const supabase = createClient()

  const fetchNote = async () => {
    try {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      if (data) {
        setNote(data)
        setTitle(data.title)
        setContent(data.content)
        if (data.updated_at) setLastSaved(new Date(data.updated_at))
      }
    } catch (err: any) {
      console.error(err)
      setError(err instanceof Error ? err.message : 'Unknown error')
      toast.error('Failed to load note')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNote()
  }, [id])

  // Debounced save function
  const debouncedSave = useCallback(
    debounce(async (updatedTitle: string, updatedContent: string) => {
      setSaving(true)
      try {
        await updateNote(id, { title: updatedTitle, content: updatedContent })
        setLastSaved(new Date())
      } catch (err) {
        toast.error('Auto-save failed')
      } finally {
        setSaving(false)
      }
    }, 1000),
    [id]
  )

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextTitle = e.target.value
    setTitle(nextTitle)
    debouncedSave(nextTitle, content)
  }

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this note?')) {
      try {
        await deleteNote(id)
        toast.success('Note deleted')
        router.push('/dashboard')
      } catch (err) {
        toast.error('Failed to delete note')
      }
    }
  }

  // Keyboard shortcut Ctrl+S (for manual save feedback)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        setSaving(true)
        updateNote(id, { title, content })
          .then(() => {
            setLastSaved(new Date())
            toast.success('Manual save complete')
          })
          .catch(() => toast.error('Save failed'))
          .finally(() => setSaving(false))
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [id, title, content])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50/50 dark:bg-gray-950">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50/50 dark:bg-gray-950 px-4">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h2 className="text-xl font-bold mb-2">Note not found</h2>
        <p className="text-gray-500 mb-6">{error}</p>
        <Button onClick={() => router.push('/dashboard')}>Back to Dashboard</Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col">
      {/* Header */}
      <header className="px-4 h-16 flex items-center justify-between border-b bg-white/80 dark:bg-gray-950/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => router.push('/dashboard')}
            className="rounded-full"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="flex flex-col">
            <h1 className="text-sm font-semibold truncate max-w-[150px] sm:max-w-[300px]">
              {title || 'Untitled Note'}
            </h1>
            <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-medium uppercase tracking-wider">
              {saving ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="h-3 w-3 text-green-500" />
                  Saved {lastSaved && format(lastSaved, 'h:mm a')}
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={async () => {
              if (note) {
                const newFavorite = !note.favorite
                setNote({ ...note, favorite: newFavorite })
                await toggleFavorite(id, newFavorite)
                toast.success(newFavorite ? 'Added to favorites' : 'Removed from favorites')
              }
            }}
            className={cn(
              "rounded-full h-10 w-10 transition-colors",
              note?.favorite ? "text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20" : "text-gray-400"
            )}
          >
            <Star className={cn("h-5 w-5", note?.favorite && "fill-current")} />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger 
              disabled={isAiLoading}
              className={cn(
                "rounded-full h-10 w-10 transition-all duration-300 flex items-center justify-center outline-none",
                isAiLoading ? "bg-primary/10 text-primary animate-pulse" : "text-gray-400 hover:text-primary hover:bg-primary/5"
              )}
              title="AI Tools"
            >
              {isAiLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 rounded-2xl p-2 border-gray-200 dark:border-gray-800 shadow-2xl mt-2 overflow-hidden">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="px-3 py-2 text-xs font-black uppercase tracking-widest text-gray-400">AI Productivity</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-gray-100 dark:bg-gray-800" />
                <DropdownMenuItem 
                  onClick={handleAiSummarize} 
                  className="rounded-xl py-3 px-3 cursor-pointer group transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 rounded-lg group-hover:scale-110 transition-transform">
                      <Wand2 className="h-4 w-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">Summarize Note</span>
                      <span className="text-[10px] text-gray-400 font-medium leading-tight">Generate a concise overview</span>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={handleAiBullets} 
                  className="rounded-xl py-3 px-3 cursor-pointer group transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg group-hover:scale-110 transition-transform">
                      <ListChecks className="h-4 w-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">Key Takeaways</span>
                      <span className="text-[10px] text-gray-400 font-medium leading-tight">Extract main bullet points</span>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={handleAiTopics} 
                  className="rounded-xl py-3 px-3 cursor-pointer group transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-lg group-hover:scale-110 transition-transform">
                      <Tag className="h-4 w-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">Topic Tags</span>
                      <span className="text-[10px] text-gray-400 font-medium leading-tight">Suggest relevant category tags</span>
                    </div>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger className="text-gray-400 hover:text-primary hover:bg-primary/10 rounded-full h-10 w-10 transition-colors flex items-center justify-center">
              <Download className="h-5 w-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-2xl p-2 border-gray-200 dark:border-gray-800 shadow-2xl mt-2">
              <DropdownMenuItem onClick={handleExportTxt} className="rounded-xl py-2 cursor-pointer font-medium mb-1 gap-2">
                <FileText className="h-4 w-4" />
                Download as TXT
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportPdf} className="rounded-xl py-2 cursor-pointer font-medium gap-2">
                <FileDown className="h-4 w-4" />
                Download as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleDelete}
            className="text-gray-400 hover:text-destructive hover:bg-destructive/10 rounded-full h-10 w-10 transition-colors"
          >
            <Trash2 className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Editor Content */}
      <main className="flex-1 flex flex-col container max-w-4xl mx-auto px-6 py-8 md:py-12">
        <Input
          value={title}
          onChange={handleTitleChange}
          placeholder="Note Title"
          className="text-3xl md:text-5xl font-bold border-none bg-transparent px-0 focus-visible:ring-0 placeholder:text-gray-200 dark:placeholder:text-gray-800 mb-6 h-auto py-2"
        />
        
        <div className="flex-1">
          <Editor 
            content={content} 
            onChange={(newContent) => {
              setContent(newContent)
              debouncedSave(title, newContent)
            }} 
            placeholder="Start writing your thoughts..."
          />
        </div>
      </main>

      {/* Footer Info (Mobile) */}
      <footer className="px-6 py-4 border-t bg-gray-50/50 dark:bg-gray-900/50 sm:hidden">
        <p className="text-xs text-center text-gray-400">
          Auto-saves in real-time. Use Ctrl+S to save manually.
        </p>
      </footer>
    </div>
  )
}
