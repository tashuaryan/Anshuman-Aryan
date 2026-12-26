import { useEffect, useRef, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { TextStyleKit } from '@tiptap/extension-text-style'
import Highlight from '@tiptap/extension-highlight'
import TextAlign from '@tiptap/extension-text-align'
import Image from '@tiptap/extension-image'
import { uploadImage } from '../lib/uploadImage'
import { countWords, normalizeExternalUrl, readingMinutes, stripHtml } from '../lib/utils'

const fonts = [
  { label: 'Default font', value: '' },
  { label: 'Times New Roman', value: '"Times New Roman", Times, serif' },
  { label: 'Cormorant Garamond', value: '"Cormorant Garamond", Georgia, serif' },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Garamond', value: 'Garamond, "Times New Roman", serif' },
  { label: 'Palatino', value: '"Palatino Linotype", Palatino, Georgia, serif' },
  { label: 'Inter', value: 'Inter, system-ui, sans-serif' },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif' },
  { label: 'Verdana', value: 'Verdana, Geneva, sans-serif' },
  { label: 'Trebuchet MS', value: '"Trebuchet MS", Helvetica, sans-serif' },
  { label: 'Courier New', value: '"Courier New", Courier, monospace' },
]

const sizes = ['12px', '14px', '16px', '18px', '20px', '22px', '24px', '28px', '32px', '40px', '48px']

const highlightColors = [
  { label: 'Soft yellow', color: '#fef08a' },
  { label: 'Mist blue', color: '#dbeafe' },
  { label: 'Sage green', color: '#dcfce7' },
  { label: 'Blush', color: '#fce7f3' },
  { label: 'Warm sand', color: '#f3ead8' },
]

const selectClass =
  'h-8 rounded-sm border border-navy/15 bg-white px-2 text-xs text-navy outline-none transition-colors hover:border-navy focus:border-navy'

function Btn({ onClick, active, disabled, title, children }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active === undefined ? undefined : !!active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={
        'min-w-8 rounded-sm px-2 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ' +
        (active ? 'bg-navy text-paper' : 'text-navy/80 hover:bg-mist hover:text-navy')
      }
    >
      {children}
    </button>
  )
}

function Divider() {
  return <span className="mx-1 h-5 w-px bg-navy/15" aria-hidden="true" />
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = 'Start writing your story…',
  onOpenMediaPicker,
}) {
  const fileRef = useRef(null)
  const onChangeRef = useRef(onChange)
  const lastHtmlRef = useRef(value || '')
  const [focusMode, setFocusMode] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showHighlights, setShowHighlights] = useState(false)

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyleKit,
      Highlight.configure({ multicolor: true }),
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
      if (ed.isDestroyed || !ed.schema) return
      const html = ed.getHTML()
      lastHtmlRef.current = html
      onChangeRef.current?.(html)
    },
  })

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  // Sync external value changes safely (avoids StrictMode / destroyed schema crash).
  useEffect(() => {
    if (!editor || editor.isDestroyed || !editor.schema) return
    const next = value || ''
    if (next === lastHtmlRef.current) return
    try {
      const current = editor.getHTML()
      if (next !== current) {
        editor.commands.setContent(next, { emitUpdate: false })
      }
      lastHtmlRef.current = next
    } catch {
      // Ignore transient React StrictMode unmount/remount before schema is ready.
    }
  }, [value, editor])

  // Escape exits distraction-free focus mode.
  useEffect(() => {
    if (!focusMode) return
    function onKey(e) {
      if (e.key === 'Escape') setFocusMode(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focusMode])

  if (!editor || editor.isDestroyed || !editor.schema) return null

  const textStyle = editor.getAttributes('textStyle')
  const currentBlock = editor.isActive('heading', { level: 1 })
    ? 'h1'
    : editor.isActive('heading', { level: 2 })
      ? 'h2'
      : editor.isActive('heading', { level: 3 })
        ? 'h3'
        : editor.isActive('heading', { level: 4 })
          ? 'h4'
          : editor.isActive('blockquote')
            ? 'blockquote'
            : editor.isActive('codeBlock')
              ? 'codeBlock'
              : 'p'

  const words = countWords(value)
  const chars = stripHtml(value).length
  const mins = readingMinutes(value)

  function setBlockType(type) {
    const chain = editor.chain().focus()
    if (type === 'p') chain.setParagraph().run()
    else if (type === 'h1') chain.toggleHeading({ level: 1 }).run()
    else if (type === 'h2') chain.toggleHeading({ level: 2 }).run()
    else if (type === 'h3') chain.toggleHeading({ level: 3 }).run()
    else if (type === 'h4') chain.toggleHeading({ level: 4 }).run()
    else if (type === 'blockquote') chain.toggleBlockquote().run()
    else if (type === 'codeBlock') chain.toggleCodeBlock().run()
  }

  function setLink() {
    const previous = editor.getAttributes('link').href || ''
    const url = window.prompt('Link address (leave empty to remove)', previous)
    if (url === null) return
    const trimmed = url.trim()
    if (!trimmed) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    const safe = /^(mailto:|tel:|\/)/i.test(trimmed) ? trimmed : normalizeExternalUrl(trimmed)
    if (!safe) {
      window.alert('Please enter a valid http:// or https:// URL.')
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: safe }).run()
  }

  function insertImageUrl() {
    const url = window.prompt('Paste an image URL (https://…)', '')
    if (!url) return
    const safe = normalizeExternalUrl(url)
    if (!safe) {
      window.alert('Please enter a valid image URL.')
      return
    }
    const alt = window.prompt('Alt text (optional description for accessibility)', '') || ''
    editor.chain().focus().setImage({ src: safe, alt }).run()
  }

  async function handleImage(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const alt = window.prompt('Describe the image for accessibility (alt text). Optional.', '') || ''
      const { url } = await uploadImage(file, { alt })
      editor.chain().focus().setImage({ src: url, alt }).run()
    } catch (err) {
      window.alert('Image upload failed: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  function insertCallout() {
    editor
      .chain()
      .focus()
      .insertContent(
        '<blockquote><p>Write your standout pull quote here…</p></blockquote><p></p>'
      )
      .run()
  }

  function insertSignature() {
    editor
      .chain()
      .focus()
      .insertContent('<hr /><p><em>Written by Anshuman Aryan.</em></p>')
      .run()
  }

  const wrapperClass = focusMode
    ? 'rich-editor fixed inset-0 z-[80] flex flex-col bg-white shadow-2xl'
    : 'rich-editor overflow-hidden rounded-md border border-navy/20 bg-white shadow-[0_1px_3px_rgba(14,30,61,0.05)]'

  return (
    <div className={wrapperClass}>
      {/* Row 1: Block style, Font (incl. Times New Roman), Size, Color, Highlight */}
      <div className="flex flex-wrap items-center gap-1 border-b border-navy/10 bg-paper px-2 py-2 sm:px-2.5">
        <select
          title="Text style"
          aria-label="Text style"
          value={currentBlock}
          onChange={(e) => setBlockType(e.target.value)}
          className={selectClass}
        >
          <option value="p">Paragraph</option>
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
          <option value="h4">Heading 4</option>
          <option value="blockquote">Quote</option>
          <option value="codeBlock">Code block</option>
        </select>

        <select
          title="Font family"
          aria-label="Font family"
          value={textStyle.fontFamily || ''}
          onChange={(e) => {
            const v = e.target.value
            if (v) editor.chain().focus().setFontFamily(v).run()
            else editor.chain().focus().unsetFontFamily().run()
          }}
          className={selectClass + ' min-w-[140px]'}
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

        <Divider />

        <label className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-sm border border-navy/15 bg-white px-2 text-[11px] font-medium text-navy/80" title="Text color">
          <span>A</span>
          <input
            type="color"
            aria-label="Text color"
            value={textStyle.color || '#0e1e3d'}
            onChange={(e) => editor.chain().focus().setColor(e.target.value).run()}
            className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
          />
        </label>
        <Btn title="Reset text color" onClick={() => editor.chain().focus().unsetColor().run()}>
          Reset
        </Btn>

        <div className="relative">
          <Btn
            title="Highlight color"
            active={editor.isActive('highlight')}
            onClick={() => setShowHighlights((v) => !v)}
          >
            Highlight ▾
          </Btn>
          {showHighlights && (
            <div className="fixed left-4 right-4 top-auto z-50 mt-1 flex flex-wrap items-center justify-center gap-2 rounded-sm border border-navy/15 bg-white p-2.5 shadow-lg sm:absolute sm:left-0 sm:right-auto sm:top-9 sm:mt-0 sm:flex-nowrap sm:p-2">
              {highlightColors.map((h) => (
                <button
                  key={h.color}
                  type="button"
                  title={h.label}
                  aria-label={h.label}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    editor.chain().focus().toggleHighlight({ color: h.color }).run()
                    setShowHighlights(false)
                  }}
                  className="h-6 w-6 rounded-full border border-navy/20 transition-transform hover:scale-110"
                  style={{ backgroundColor: h.color }}
                />
              ))}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  editor.chain().focus().unsetHighlight().run()
                  setShowHighlights(false)
                }}
                className="ml-1 border border-navy/15 px-1.5 py-0.5 text-[10px] uppercase text-navy/70 hover:bg-mist"
              >
                Off
              </button>
            </div>
          )}
        </div>

        <div className="ml-auto flex items-center gap-1">
          <Btn
            title={focusMode ? 'Exit focus mode (Esc)' : 'Distraction-free focus mode'}
            active={focusMode}
            onClick={() => setFocusMode((v) => !v)}
          >
            {focusMode ? 'Exit focus' : 'Focus mode'}
          </Btn>
        </div>
      </div>

      {/* Row 2: Marks, Alignment, Lists, Links, Media, Blocks, Undo/Redo */}
      <div className="flex flex-wrap items-center gap-0.5 border-b border-navy/15 bg-paper/70 px-2 py-1.5 sm:px-2.5">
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
          title="Inline code"
          active={editor.isActive('code')}
          onClick={() => editor.chain().focus().toggleCode().run()}
        >
          {'</>'}
        </Btn>
        <Btn title="Clear formatting" onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}>
          Clear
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
        <Btn
          title="Justify text"
          active={editor.isActive({ textAlign: 'justify' })}
          onClick={() => editor.chain().focus().setTextAlign('justify').run()}
        >
          Justify
        </Btn>

        <Divider />

        <Btn
          title="Bullet list"
          active={editor.isActive('bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          • List
        </Btn>
        <Btn
          title="Numbered list"
          active={editor.isActive('orderedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          1. List
        </Btn>
        <Btn title="Pull quote" onClick={insertCallout}>
          “Quote”
        </Btn>
        <Btn title="Horizontal divider" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          —
        </Btn>
        <Btn title="Insert byline note" onClick={insertSignature}>
          Byline
        </Btn>

        <Divider />

        <Btn title="Add or edit link" active={editor.isActive('link')} onClick={setLink}>
          Link
        </Btn>
        <Btn title="Upload photo" disabled={uploading} onClick={() => fileRef.current?.click()}>
          {uploading ? 'Uploading…' : 'Upload photo'}
        </Btn>
        <Btn title="Insert photo from URL" onClick={insertImageUrl}>
          Image URL
        </Btn>
        {onOpenMediaPicker && (
          <Btn title="Insert photo from Media Library" onClick={onOpenMediaPicker}>
            Library
          </Btn>
        )}

        <Divider />

        <Btn title="Undo" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}>
          Undo
        </Btn>
        <Btn title="Redo" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}>
          Redo
        </Btn>
      </div>

      {/* Scrollable writing surface */}
      <div className={focusMode ? 'mx-auto w-full max-w-4xl flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8' : ''}>
        <EditorContent editor={editor} />
      </div>

      {/* Live status bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-navy/10 bg-paper/70 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-blue">
        <span>
          {words.toLocaleString('en-IN')} words · {chars.toLocaleString('en-IN')} characters · {mins}{' '}
          min read
        </span>
        <span>Tip: Select text for bold/italic · Choose Times New Roman in Font</span>
      </div>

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
