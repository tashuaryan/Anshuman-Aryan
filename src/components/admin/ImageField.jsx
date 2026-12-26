import { useId, useRef, useState } from 'react'
import { uploadImage } from '../../lib/uploadImage'
import { useToast } from '../../context/ToastContext'
import { Button, labelClass } from './AdminUI'

export default function ImageField({
  value,
  onChange,
  label = 'Image',
  hint = 'JPG, PNG, WEBP, GIF or AVIF. Max 10 MB.',
  aspect = 'aspect-[16/9]',
}) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const toast = useToast()
  const id = useId()

  async function handleFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const { url } = await uploadImage(file, { alt: label })
      onChange(url)
      toast.success('Image uploaded')
    } catch (err) {
      toast.error(err.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <span className={labelClass}>{label}</span>
      <div className="mt-1.5 overflow-hidden rounded-sm border border-ink/15 bg-sand">
        <div className={`${aspect} w-full`}>
          {value ? (
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-ink/35">
              No image
            </div>
          )}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input
          id={id}
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          onChange={handleFile}
          className="hidden"
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? 'Uploading…' : value ? 'Change image' : 'Upload image'}
        </Button>
        {value && (
          <Button variant="ghost" size="sm" onClick={() => onChange('')} disabled={uploading}>
            Remove
          </Button>
        )}
      </div>
      {hint && <p className="mt-2 text-xs text-ink/45">{hint}</p>}
    </div>
  )
}
