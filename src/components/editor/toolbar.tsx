'use client'

import { type Editor } from '@tiptap/react'
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Quote,
  Heading1,
  Heading2,
  Code,
  Undo,
  Redo,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ToolbarProps {
  editor: Editor | null
}

export function Toolbar({ editor }: ToolbarProps) {
  if (!editor) return null

  const tools = [
    {
      icon: Heading1,
      name: 'Heading 1',
      action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
      active: editor.isActive('heading', { level: 1 }),
    },
    {
      icon: Heading2,
      name: 'Heading 2',
      action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      active: editor.isActive('heading', { level: 2 }),
    },
    {
      icon: Bold,
      name: 'Bold',
      action: () => editor.chain().focus().toggleBold().run(),
      active: editor.isActive('bold'),
      shortcut: 'Ctrl+B',
    },
    {
      icon: Italic,
      name: 'Italic',
      action: () => editor.chain().focus().toggleItalic().run(),
      active: editor.isActive('italic'),
      shortcut: 'Ctrl+I',
    },
    {
      icon: UnderlineIcon,
      name: 'Underline',
      action: () => editor.chain().focus().toggleUnderline().run(),
      active: editor.isActive('underline'),
      shortcut: 'Ctrl+U',
    },
    {
      icon: List,
      name: 'Bullet List',
      action: () => editor.chain().focus().toggleBulletList().run(),
      active: editor.isActive('bulletList'),
    },
    {
      icon: ListOrdered,
      name: 'Ordered List',
      action: () => editor.chain().focus().toggleOrderedList().run(),
      active: editor.isActive('orderedList'),
    },
    {
      icon: Code,
      name: 'Code Block',
      action: () => editor.chain().focus().toggleCodeBlock().run(),
      active: editor.isActive('codeBlock'),
    },
    {
      icon: Quote,
      name: 'Blockquote',
      action: () => editor.chain().focus().toggleBlockquote().run(),
      active: editor.isActive('blockquote'),
    },
  ]

  return (
    <div className="flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-gray-900 border rounded-xl shadow-sm mb-4 sticky top-20 z-10">
      {tools.map((tool, index) => (
        <Button
          key={index}
          variant="ghost"
          size="sm"
          onClick={tool.action}
          className={cn(
            'h-9 w-9 p-0 rounded-lg transition-colors',
            tool.active ? 'bg-primary/10 text-primary hover:bg-primary/20' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
          )}
          title={tool.name + (tool.shortcut ? ` (${tool.shortcut})` : '')}
        >
          <tool.icon className="h-4 w-4" />
        </Button>
      ))}
      <div className="w-px h-6 bg-gray-200 dark:bg-gray-800 mx-1" />
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().undo()}
        className="h-9 w-9 p-0 rounded-lg transition-colors"
      >
        <Undo className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().redo()}
        className="h-9 w-9 p-0 rounded-lg transition-colors"
      >
        <Redo className="h-4 w-4" />
      </Button>
    </div>
  )
}
