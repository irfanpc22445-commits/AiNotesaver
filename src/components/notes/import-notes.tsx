'use client'

import { useState, useCallback } from 'react'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { CloudUpload, FileText, Loader2, X, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

interface ImportNotesProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ImportNotes({ open, onOpenChange }: ImportNotesProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [isImporting, setIsImporting] = useState(false)
  const [successCount, setSuccessCount] = useState(0)
  const supabase = createClient()
  const router = useRouter()

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const processFiles = (fileList: FileList | File[]) => {
    const validFiles = Array.from(fileList).filter(file => 
      file.name.endsWith('.txt') || file.name.endsWith('.md') || file.name.endsWith('.json')
    )
    
    if (validFiles.length < Array.from(fileList).length) {
      toast.warning('Some files were ignored (only .txt, .md, .json supported)')
    }
    
    setFiles(prev => [...prev, ...validFiles])
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    processFiles(e.dataTransfer.files)
  }, [])

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index))
  }

  const handleImport = async () => {
    if (files.length === 0) return
    
    setIsImporting(true)
    let imported = 0
    
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      for (const file of files) {
        const text = await file.text()
        
        if (file.name.endsWith('.json')) {
          try {
            const data = JSON.parse(text)
            const notesToInsert = Array.isArray(data) ? data : [data]
            
            for (const item of notesToInsert) {
              await supabase.from('notes').insert({
                user_id: user.id,
                title: item.title || 'Imported Note',
                content: item.content || '',
                favorite: !!item.favorite
              })
              imported++
            }
          } catch (e) {
            toast.error(`Failed to parse JSON in ${file.name}`)
          }
        } else {
          await supabase.from('notes').insert({
            user_id: user.id,
            title: file.name.replace(/\.[^/.]+$/, ""),
            content: text,
          })
          imported++
        }
      }
      
      setSuccessCount(imported)
      toast.success(`Successfully imported ${imported} notes`)
      router.refresh()
      setTimeout(() => {
        onOpenChange(false)
        setFiles([])
        setSuccessCount(0)
      }, 1500)
    } catch (error) {
      console.error(error)
      toast.error('Import failed. Please try again.')
    } finally {
      setIsImporting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
        <div className="p-8 bg-white dark:bg-gray-950">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-black tracking-tight">Import Your Notes</DialogTitle>
            <DialogDescription className="text-gray-500 font-medium">
              Drag and drop your .txt, .md, or .json files below to migrate them to Notes Saver.
            </DialogDescription>
          </DialogHeader>

          {successCount > 0 ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4 animate-in zoom-in-95 fade-in duration-300">
              <div className="h-20 w-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-500">
                <CheckCircle2 className="h-10 w-10" />
              </div>
              <h3 className="text-xl font-bold">Import Successful!</h3>
              <p className="text-sm text-gray-500 font-medium">Added {successCount} notes to your collection.</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                  "border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center transition-all duration-200 cursor-pointer",
                  isDragging 
                    ? "border-primary bg-primary/5 scale-[0.98]" 
                    : "border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50"
                )}
                onClick={() => document.getElementById('file-input')?.click()}
              >
                <input
                  id="file-input"
                  type="file"
                  multiple
                  accept=".txt,.md,.json"
                  className="hidden"
                  onChange={(e) => e.target.files && processFiles(e.target.files)}
                />
                <div className="p-4 bg-white dark:bg-gray-900 rounded-2xl shadow-sm mb-4">
                  <CloudUpload className="h-8 w-8 text-primary" />
                </div>
                <p className="font-bold text-gray-900 dark:text-gray-100 mb-1">Click to upload or drag and drop</p>
                <p className="text-xs text-gray-500 font-medium tracking-tight">Supported: Markdown, Text, and multiple-note JSON</p>
              </div>

              {files.length > 0 && (
                <div className="max-h-48 overflow-y-auto space-y-2 pr-2 scrollbar-thin">
                  {files.map((file, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 group animate-in slide-in-from-bottom-2">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="p-2 bg-white dark:bg-gray-950 rounded-lg shadow-sm shrink-0">
                          <FileText className="h-4 w-4 text-gray-400" />
                        </div>
                        <span className="text-xs font-bold truncate text-gray-700 dark:text-gray-300">{file.name}</span>
                      </div>
                      <button 
                        onClick={() => removeFile(i)}
                        className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 rounded-md transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="bg-gray-50/50 dark:bg-gray-900/50 p-6 border-t dark:border-gray-800">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl font-bold">Cancel</Button>
          <Button 
            onClick={handleImport} 
            disabled={files.length === 0 || isImporting || successCount > 0}
            className="rounded-xl px-8 font-black shadow-lg shadow-primary/20 min-w-[120px]"
          >
            {isImporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Importing...
              </>
            ) : (
              'Start Import'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
