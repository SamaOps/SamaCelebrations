import { supabase } from '@/integrations/supabase/client'

const BUCKET = 'celebration-media'
const MAX_DIMENSION = 720
const JPEG_QUALITY = 0.82

async function compressImageToBlob(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const objectUrl = URL.createObjectURL(file)

    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      let { width, height } = img
      if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
        if (width >= height) {
          height = Math.round((height * MAX_DIMENSION) / width)
          width = MAX_DIMENSION
        } else {
          width = Math.round((width * MAX_DIMENSION) / height)
          height = MAX_DIMENSION
        }
      }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Could not process image'))
        return
      }
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob)
          else reject(new Error('Image compression failed'))
        },
        'image/jpeg',
        JPEG_QUALITY,
      )
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Could not read image file'))
    }

    img.src = objectUrl
  })
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Failed to encode image'))
    }
    reader.onerror = () => reject(new Error('Failed to encode image'))
    reader.readAsDataURL(blob)
  })
}

/**
 * Compresses an uploaded image and stores it in Supabase Storage (`celebration-media`).
 * Falls back to a compressed data URL if Storage is unreachable.
 */
export async function uploadCelebrationImage(
  file: File,
  folder: 'avatars' | 'memories' | 'celebrations',
): Promise<string> {
  const compressed = await compressImageToBlob(file)
  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, compressed, {
      contentType: 'image/jpeg',
      cacheControl: '31536000',
      upsert: false,
    })

  if (!error) {
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(filePath)
    if (data?.publicUrl) {
      return data.publicUrl
    }
  }

  return blobToDataUrl(compressed)
}
