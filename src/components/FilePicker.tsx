import { Paperclip, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatFileSize } from '@/lib/format'
import { Button } from './ui/button'

// The same limits as the API (FR-04)
const MAX_FILES = 5
const MAX_BYTES = 10 * 1024 * 1024
const EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx']

/** Lets the user attach files, and refuses files that the API would reject. */
export function FilePicker({ files, onChange }: { files: File[]; onChange: (files: File[]) => void }) {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  function add(chosen: File[]) {
    const wrongType = chosen.find(
      (file) => !EXTENSIONS.includes(file.name.split('.').pop()!.toLowerCase()),
    )
    const tooBig = chosen.find((file) => file.size > MAX_BYTES)
    if (wrongType) setError(t('validation.fileType', { name: wrongType.name }))
    else if (tooBig) setError(t('validation.fileTooBig', { name: tooBig.name }))
    else if (files.length + chosen.length > MAX_FILES) setError(t('validation.tooManyFiles'))
    else {
      setError(null)
      onChange([...files, ...chosen])
    }
  }

  return (
    <div className="grid gap-2">
      <input
        ref={input}
        type="file"
        multiple
        hidden
        accept={EXTENSIONS.map((extension) => `.${extension}`).join(',')}
        onChange={(event) => {
          add([...(event.target.files ?? [])])
          event.target.value = '' // so the same file can be chosen again
        }}
      />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Button variant="outline" onClick={() => input.current?.click()}>
          <Paperclip aria-hidden className="size-4" />
          {t('tickets.addFiles')}
        </Button>
        <p className="text-sm text-muted">{t('tickets.filesHint')}</p>
      </div>
      {error && (
        <p role="alert" className="text-sm wrap-anywhere text-danger">
          {error}
        </p>
      )}
      {files.length > 0 && (
        <ul className="grid gap-1">
          {files.map((file, index) => (
            <li key={index} className="flex items-center gap-2 rounded-md bg-canvas pl-3">
              <span className="min-w-0 flex-1 wrap-anywhere">{file.name}</span>
              <span className="shrink-0 text-sm text-muted">{formatFileSize(file.size)}</span>
              <Button
                variant="ghost"
                className="px-3"
                aria-label={`${t('common.remove')}: ${file.name}`}
                onClick={() => onChange(files.filter((_, i) => i !== index))}
              >
                <X aria-hidden className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
