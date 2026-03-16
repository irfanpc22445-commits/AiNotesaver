'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  User, 
  Moon, 
  Sun, 
  Download, 
  Trash2, 
  ChevronLeft, 
  Shield, 
  FileText, 
  Database,
  CloudUpload,
  UserCircle,
  Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ModeToggle } from '@/components/mode-toggle'
import { toast } from 'sonner'
import { getNotes, createNote } from '@/lib/notes/actions'
import { createClient } from '@/lib/supabase/client'

export default function SettingsPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user?.user_metadata?.full_name) {
        setUsername(user.user_metadata.full_name)
      }
    }
    getUser()
  }, [])

  const handleExport = async (format: 'txt' | 'json' | 'md') => {
    try {
      const notes = await getNotes()
      let content = ''
      let filename = `notes-export-${new Date().toISOString().split('T')[0]}`

      if (format === 'json') {
        content = JSON.stringify(notes, null, 2)
        filename += '.json'
      } else {
        content = notes.map(n => {
          const body = format === 'md' ? n.content : n.content.replace(/<[^>]*>/g, '')
          return `TITLE: ${n.title}\nDATE: ${n.created_at}\n\n${body}\n\n---\n\n`
        }).join('')
        filename += format === 'md' ? '.md' : '.txt'
      }

      const blob = new Blob([content], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
      toast.success(`Notes exported as ${format.toUpperCase()}`)
    } catch (err) {
      toast.error('Export failed')
    }
  }

  const handleDeleteAccount = async () => {
    if (confirm('Are you absolutely sure? This will delete all your notes and cannot be undone.')) {
      toast.error('Account deletion not implemented in this demo.')
    }
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setLoading(true)
    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string
        if (file.name.endsWith('.json')) {
          const data = JSON.parse(text)
          if (Array.isArray(data)) {
            for (const item of data) {
              await supabase.from('notes').insert({
                user_id: user.id,
                title: item.title || 'Imported Note',
                content: item.content || '',
                favorite: !!item.favorite
              })
            }
            toast.success(`Imported ${data.length} notes`)
          }
        } else {
          await supabase.from('notes').insert({
            user_id: user.id,
            title: file.name.replace(/\.[^/.]+$/, ""),
            content: text,
          })
          toast.success('File imported successfully')
        }
        router.refresh()
      } catch (err) {
        toast.error('Import failed. Invalid file format.')
      } finally {
        setLoading(false)
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950 font-sans">
      <header className="sticky top-0 z-10 w-full border-b bg-white/80 dark:bg-gray-950/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')} className="rounded-full">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-black tracking-tight">App Settings</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-3xl">
        <div className="space-y-12">
          {/* Profile Section */}
          <section>
            <div className="flex items-center gap-2 mb-6 text-gray-400">
              <UserCircle className="h-5 w-5" />
              <h2 className="text-sm font-bold uppercase tracking-widest">Profile Settings</h2>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-8 border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
              <div className="flex items-center gap-6">
                <div className="h-20 w-20 rounded-full bg-primary/10 border-4 border-white dark:border-gray-800 shadow-xl flex items-center justify-center text-primary text-2xl font-black">
                  {username ? username[0] : 'U'}
                </div>
                <div className="flex-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Display Name</label>
                  <Input 
                    value={username} 
                    onChange={(e) => setUsername(e.target.value)} 
                    className="rounded-xl bg-gray-50/50 dark:bg-gray-950 border-none font-bold h-11"
                  />
                </div>
              </div>
              <p className="text-xs text-gray-400 font-medium italic">Your display name is managed via your Google account metadata.</p>
            </div>
          </section>

          {/* App Preferences */}
          <section>
            <div className="flex items-center gap-2 mb-6 text-gray-400">
              <Shield className="h-5 w-5" />
              <h2 className="text-sm font-bold uppercase tracking-widest">App Preferences</h2>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-3 border border-gray-100 dark:border-gray-800 shadow-sm">
              <div className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-2xl transition-colors">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl">
                    <Moon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold">Appearance</h3>
                    <p className="text-xs text-gray-500">Toggle between light and dark themes</p>
                  </div>
                </div>
                <ModeToggle />
              </div>
            </div>
          </section>

          {/* Data Management */}
          <section>
            <div className="flex items-center gap-2 mb-6 text-gray-400">
              <Database className="h-5 w-5" />
              <h2 className="text-sm font-bold uppercase tracking-widest">Data Management</h2>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-3 border border-gray-100 dark:border-gray-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-2xl transition-colors relative overflow-hidden group">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl">
                    <CloudUpload className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold">Import Notes</h3>
                    <p className="text-xs text-gray-500">Upload .txt, .md, or .json files</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="rounded-xl relative z-10 font-bold border-gray-200" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Choose File'}
                </Button>
                <input 
                  type="file" 
                  accept=".txt,.md,.json" 
                  onChange={handleImport} 
                  className="absolute inset-0 opacity-0 cursor-pointer z-20"
                />
              </div>

              <div className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-2xl transition-colors">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-2xl">
                    <Download className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold">Export All Data</h3>
                    <p className="text-xs text-gray-500">Download your notes archive</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => handleExport('md')} className="rounded-xl font-bold text-[10px] uppercase tracking-tighter">MD</Button>
                  <Button variant="ghost" size="sm" onClick={() => handleExport('json')} className="rounded-xl font-bold text-[10px] uppercase tracking-tighter">JSON</Button>
                  <Button variant="ghost" size="sm" onClick={() => handleExport('txt')} className="rounded-xl font-bold text-[10px] uppercase tracking-tighter">TXT</Button>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-2xl transition-colors">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-2xl">
                    <Trash2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-red-600">Delete Account</h3>
                    <p className="text-xs text-gray-500">Permanently remove all data</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={handleDeleteAccount} className="rounded-xl font-bold text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30">Destroy</Button>
              </div>
            </div>
          </section>
        </div>

        <footer className="mt-20 text-center py-10 opacity-30 grayscale saturate-0 pointer-events-none">
          <p className="text-[10px] uppercase font-bold tracking-[0.2em]">Notes Saver Pro Edition © 2026</p>
        </footer>
      </main>
    </div>
  )
}
