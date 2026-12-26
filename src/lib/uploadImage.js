import { supabase } from './supabase'

const BUCKET = 'article-images'
const MAX_BYTES = 10 * 1024 * 1024

const MIME_EXT = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
}

export function validateImage(file) {
  if (!file) throw new Error('No file selected.')
  if (!MIME_EXT[file.type]) {
    throw new Error('Unsupported image type. Use JPG, PNG, WEBP, GIF or AVIF.')
  }
  if (file.size > MAX_BYTES) {
    throw new Error('Image is too large. Maximum size is 10 MB.')
  }
}

export async function uploadImage(file, { alt = '' } = {}) {
  validateImage(file)

  const ext = MIME_EXT[file.type]
  const now = new Date()
  const folder = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}`
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: '31536000',
    contentType: file.type,
    upsert: false,
  })
  if (error) throw error

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  const url = data.publicUrl

  try {
    await supabase.from('media').insert({
      path,
      url,
      name: file.name || path.split('/').pop(),
      alt,
      size: file.size,
      mime_type: file.type,
    })
  } catch {
    // Media table is optional for rendering; upload already succeeded.
  }

  return { url, path }
}

export async function deleteImage(path) {
  if (!path) return
  const { error } = await supabase.storage.from(BUCKET).remove([path])
  if (error && !/not found/i.test(error.message || '')) throw error
  await supabase.from('media').delete().eq('path', path)
}

export function pathFromPublicUrl(url) {
  if (!url) return null
  const marker = `/storage/v1/object/public/${BUCKET}/`
  const index = url.indexOf(marker)
  if (index === -1) return null
  return decodeURIComponent(url.slice(index + marker.length).split('?')[0])
}
