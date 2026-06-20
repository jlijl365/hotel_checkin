import { useRef } from 'react'

export default function PhotoUpload({ label, hint, preview, onFile, onRemove, aspectClass }) {
  const inputRef = useRef()

  function handleChange(e) {
    const file = e.target.files?.[0]
    if (file) onFile(file)
    e.target.value = ''
  }

  return (
    <div className={`photo-upload ${aspectClass || ''}`}>
      <div className="photo-upload-label">{label}</div>
      {preview ? (
        <div className="photo-preview-wrap">
          <img src={preview} className="photo-preview" alt="" />
          <button className="photo-remove" onClick={onRemove} type="button">×</button>
        </div>
      ) : (
        <button
          type="button"
          className="photo-drop-zone"
          onClick={() => inputRef.current.click()}
        >
          <span className="photo-drop-icon">+</span>
          <span className="photo-drop-hint">{hint}</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={handleChange}
      />
    </div>
  )
}
