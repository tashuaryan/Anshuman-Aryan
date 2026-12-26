import { useEffect, useRef } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { TextStyleKit } from '@tiptap/extension-text-style'
import Highlight from '@tiptap/extension-highlight'
import TextAlign from '@tiptap/extension-text-align'
import Image from '@tiptap/extension-image'
import { uploadImage } from '../lib/uploadImage'

const fonts = [
  { label: 'Font', value: '' },
  { label: 'Cormorant', value: 'Cormorant Garamond, serif' },
  { label: 'Inter', value: 'Inter, sans-serif' },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Courier', value: 'Courier New, monospace' },
]

const sizes = ['14px', '16px', '18px', '20px', '24px', '32px']

const selectClass =
  'h-8 border border-ink/15 bg-white px-2 text-xs text-ink outline-none transition-colors hover:border-accent'

function Btn({ onClick, active, title, children }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={!!active}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={
        'min-w-8 rounded-sm px-2 py-1.5 text-xs font-medium transition-colors ' +
        (active ? 'bg-ink text-paper' : 'text-ink/80 hover:bg-sand hover:text-ink')
      }
    >
      {children}
    </button>
  )
}

function Divider() {
  return <span className="mx-1 h-5 w-px bg-ink/15" aria-hidden="true" />
}

export default function RichTextEditor({ value, onChange, placeholder = 'Start writing your story…' }) {
  const fileRef = useRef(null)
  const onChangeRef = useRef(onChange)

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyleKit,
      Highlight.configure({ multicolor: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Image.configure({ allowBase64: false }),
    ],
    content: value || '',
    shouldRerenderOnTransaction: true,
    editorProps: {
      attributes: {
        class: 'article-content outline-none',
        'data-placeholder': placeholder,
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChangeRef.current?.(ed.getHTML())
    },
  })

  // Keep external value changes (e.g. loading an existing article) in sync.
  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || '', { emitUpdate: false })
    }
  }, [value, editor])

  if (!editor) return null

  function setLink() {
    const previous = editor.getAttributes('link').href || ''
    const url = window.prompt('Link address (leave empty to remove)', previous)
    if (url === null) return
    const trimmed = url.trim()
    if (!trimmed) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
    } else {
      const safe = /^(https?:|mailto:|tel:|\/)/i.test(trimmed) ? trimmed : `https://${trimmed}`
      editor.chain().focus().extendMarkRange('link').setLink({ href: safe }).run()
    }
  }

  async function handleImage(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const alt = window.prompt('Describe the image for accessibility (alt text). Optional.', '') || ''
      const { url } = await uploadImage(file, { alt })
      editor.chain().focus().setImage({ src: url, alt }).run()
    } catch (err) {
      window.alert('Image upload failed: ' + err.message)
    }
  }

  const textStyle = editor.getAttributes('textStyle')

  return (
    <div className="rich-editor overflow-hidden rounded-sm border border-ink/20 bg-white">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-ink/15 bg-paper p-2">
        <select
          title="Font"
          aria-label="Font family"
          value={textStyle.fontFamily || ''}
          onChange={(e) => {
            const v = e.target.value
            if (v) editor.chain().focus().setFontFamily(v).run()
            else editor.chain().focus().unsetFontFamily().run()
          }}
          className={selectClass}
        >
          {fonts.map((f) => (
            <option key={f.label} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>

        <select
          title="Font size"
          aria-label="Font size"
          value={textStyle.fontSize || ''}
          onChange={(e) => {
            const v = e.target.value
            if (v) editor.chain().focus().setFontSize(v).run()
            else editor.chain().focus().unsetFontSize().run()
          }}
          className={selectClass}
        >
          <option value="">Size</option>
          {sizes.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <input
          type="color"
          title="Text color"
          aria-label="Text color"
          value={textStyle.color || '#0a1f44'}
          onChange={(e) => editor.chain().focus().setColor(e.target.value).run()}
          className="h-8 w-8 cursor-pointer border border-ink/15 bg-white p-0.5"
        />

        <Divider />

        <Btn title="Bold" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
          <span className="font-bold">B</span>
        </Btn>
        <Btn title="Italic" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <span className="italic">I</span>
        </Btn>
        <Btn
          title="Underline"
          active={editor.isActive('underline')}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <span className="underline">U</span>
        </Btn>
        <Btn
          title="Strikethrough"
          active={editor.isActive('strike')}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <span className="line-through">S</span>
        </Btn>
        <Btn
          title="Highlight"
          active={editor.isActive('highlight')}
          onClick={() => editor.chain().focus().toggleHighlight().run()}
        >
          Highlight
        </Btn>
        <Btn title="Clear formatting" onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}>
          Clear
        </Btn>

        <Divider />

        <Btn
          title="Big heading"
          active={editor.isActive('heading', { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          H2
        </Btn>
        <Btn
          title="Small heading"
          active={editor.isActive('heading', { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          H3
        </Btn>
        <Btn
          title="Bullet list"
          active={editor.isActive('bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          List
        </Btn>
        <Btn
          title="Numbered list"
          active={editor.isActive('orderedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          1.
        </Btn>
        <Btn
          title="Quote"
          active={editor.isActive('blockquote')}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          Quote
        </Btn>
        <Btn
          title="Code block"
          active={editor.isActive('codeBlock')}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        >
          {'</>'}
        </Btn>

        <Divider />

        <Btn
          title="Align left"
          active={editor.isActive({ textAlign: 'left' })}
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
        >
          Left
        </Btn>
        <Btn
          title="Align center"
          active={editor.isActive({ textAlign: 'center' })}
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
        >
          Center
        </Btn>
        <Btn
          title="Align right"
          active={editor.isActive({ textAlign: 'right' })}
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
        >
          Right
        </Btn>

        <Divider />

        <Btn title="Add or edit link" active={editor.isActive('link')} onClick={setLink}>
          Link
        </Btn>
        <Btn title="Add photo" onClick={() => fileRef.current?.click()}>
          Photo
        </Btn>
        <Btn title="Horizontal rule" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          —
        </Btn>
        <Btn title="Undo" onClick={() => editor.chain().focus().undo().run()}>
          Undo
        </Btn>
        <Btn title="Redo" onClick={() => editor.chain().focus().redo().run()}>
          Redo
        </Btn>
      </div>

      <EditorContent editor={editor} />

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        onChange={handleImage}
        className="hidden"
      />
    </div>
  )
}
