import { useRef, useState } from 'react'
import { uploadImage } from '../../lib/supabase'

// Button that uploads one or more image files to Supabase Storage and
// returns the public URLs through onUploaded(urls[]).
export default function ImageUploadButton({ onUploaded, folder = 'products', multiple = false, label = 'Upload from device' }) {
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (!files.length) return
    setBusy(true)
    const urls = []
    for (const file of files) {
      if (!file.type.startsWith('image/')) { alert(`${file.name} is not an image`); continue }
      if (file.size > 5 * 1024 * 1024) { alert(`${file.name} is larger than 5 MB`); continue }
      const { url, error } = await uploadImage(file, folder)
      if (error) {
        alert('Upload failed: ' + error.message + '\n\nMake sure supabase-categories-migration.sql has been run in Supabase and you are logged in as admin.')
        break
      }
      urls.push(url)
    }
    setBusy(false)
    if (urls.length) onUploaded(urls)
  }

  return (
    <>
      <input ref={inputRef} type="file" accept="image/*" multiple={multiple} onChange={handleFiles} style={{ display: 'none' }} />
      <button type="button" className="admin-btn secondary" disabled={busy} onClick={() => inputRef.current?.click()} style={{ whiteSpace: 'nowrap' }}>
        <i className={busy ? 'fas fa-spinner fa-spin' : 'fas fa-upload'}></i> {busy ? 'Uploading...' : label}
      </button>
    </>
  )
}
