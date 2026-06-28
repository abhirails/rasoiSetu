import { useRef, useState } from 'react'
import { uploadRecipeImage } from '@/services/admin'

interface Props {
  value: string | null
  onChange: (url: string | null) => void
  folder?: 'hero' | 'gallery' | 'steps'
  label?: string
  hint?: string
  className?: string
}

export function ImageUploader({
  value,
  onChange,
  folder = 'hero',
  label = 'Upload Image',
  hint = 'PNG, JPG, WebP up to 5 MB',
  className = '',
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  async function handleFile(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      setError('File is too large (max 5 MB)')
      return
    }
    if (!file.type.startsWith('image/')) {
      setError('Only image files are allowed')
      return
    }
    setError(null)
    setLoading(true)
    try {
      const url = await uploadRecipeImage(file, folder)
      onChange(url)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
      )}

      {value ? (
        <div className="relative group rounded-xl overflow-hidden border border-gray-700">
          <img src={value} alt="preview" className="w-full h-48 object-cover" />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="px-3 py-1.5 bg-saffron-500 text-white text-sm rounded-lg hover:bg-saffron-600 transition"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="px-3 py-1.5 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition"
            >
              Remove
            </button>
          </div>
          {loading && (
            <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>
      ) : (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`
            relative flex flex-col items-center justify-center h-48 rounded-xl border-2 border-dashed cursor-pointer transition
            ${dragging
              ? 'border-saffron-400 bg-saffron-400/10'
              : 'border-gray-600 hover:border-saffron-500 hover:bg-gray-800/50'
            }
          `}
        >
          {loading ? (
            <div className="w-8 h-8 border-4 border-saffron-400 border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <svg className="w-10 h-10 text-gray-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-sm font-medium text-gray-400">
                Drag & drop or <span className="text-saffron-400">browse</span>
              </p>
              <p className="text-xs text-gray-600 mt-1">{hint}</p>
            </>
          )}
        </div>
      )}

      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onInputChange}
      />
    </div>
  )
}
