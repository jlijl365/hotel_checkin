import { useState, useRef, useEffect, useCallback } from 'react'
import { useLang } from '../LangContext'
import { matchBrand } from '../brandData'
import { compressImage, getPhoto } from '../utils/photoStorage'
import PhotoUpload from './PhotoUpload'
import { ICON_KEYS_DEFAULT, ICON_KEYS, IconDisplay } from '../icons'

export default function AddHotelForm({ onAdd, onUpdate, onCancel, initial }) {
  const { t, lang } = useLang()
  const langRef = useRef(lang)
  useEffect(() => { langRef.current = lang }, [lang])
  const today = new Date().toISOString().slice(0, 10)
  const isEditing = !!initial
  const [form, setForm] = useState(
    initial
      ? { name: initial.name, city: initial.city, address: initial.address || '', date: initial.date, checkOut: initial.checkOut || '', notes: initial.notes || '', emoji: initial.emoji || 'Hotel' }
      : { name: '', city: '', address: '', date: today, checkOut: '', notes: '', emoji: 'Hotel' }
  )
  const [selectedGeo, setSelectedGeo] = useState(
    initial?.lat ? { lat: initial.lat, lon: initial.lon } : null
  )
  const [roomBlob,    setRoomBlob]    = useState(null)
  const [cardBlob,    setCardBlob]    = useState(null)
  const [stampBlob,   setStampBlob]   = useState(null)
  const [roomPreview, setRoomPreview] = useState(null)
  const [cardPreview, setCardPreview] = useState(null)
  const [stampPreview,setStampPreview]= useState(null)
  const stampInputRef = useRef(null)

  const [suggestions, setSuggestions] = useState([])
  const [showSugg, setShowSugg] = useState(false)
  const [loadingSugg, setLoadingSugg] = useState(false)
  const [activeSugg, setActiveSugg] = useState(-1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [showMoreIcons, setShowMoreIcons] = useState(false)
  const [editingFavs, setEditingFavs] = useState(false)
  const [pinnedIcons, setPinnedIcons] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pinned-icons')) || ICON_KEYS_DEFAULT }
    catch { return ICON_KEYS_DEFAULT }
  })

  function togglePin(key) {
    setPinnedIcons(prev => {
      const next = prev.includes(key)
        ? prev.filter(k => k !== key)
        : prev.length < 8 ? [...prev, key] : prev
      localStorage.setItem('pinned-icons', JSON.stringify(next))
      return next
    })
  }

  useEffect(() => {
    if (initial?.hasRoomPhoto) {
      getPhoto(initial.id, 'room').then(b => b && setRoomPreview(URL.createObjectURL(b)))
    }
    if (initial?.hasCardPhoto) {
      getPhoto(initial.id, 'card').then(b => b && setCardPreview(URL.createObjectURL(b)))
    }
    if (initial?.hasStampIcon) {
      getPhoto(initial.id, 'stamp').then(b => b && setStampPreview(URL.createObjectURL(b)))
    }
  }, [])

  const [showAddress,    setShowAddress]    = useState(!!(initial?.address))
  const [addrSugg,       setAddrSugg]       = useState([])
  const [showAddrSugg,   setShowAddrSugg]   = useState(false)
  const [loadingAddr,    setLoadingAddr]    = useState(false)
  const [activeAddrSugg, setActiveAddrSugg] = useState(-1)

  const debounceRef     = useRef(null)
  const addrDebounceRef = useRef(null)
  const abortRef        = useRef(null)
  const addrAbortRef    = useRef(null)
  const wrapperRef      = useRef(null)
  const addrWrapperRef  = useRef(null)
  const nominatimNameRef = useRef('')

  function set(field, value) { setForm(f => ({ ...f, [field]: value })) }

  useEffect(() => {
    function handleClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setShowSugg(false)
      if (addrWrapperRef.current && !addrWrapperRef.current.contains(e.target)) setShowAddrSugg(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  async function handleStampFile(file) {
    const blob = await compressImage(file, 300, 0.9)
    setStampBlob(blob)
    setStampPreview(URL.createObjectURL(blob))
  }

  async function handleRoomFile(file) {
    const blob = await compressImage(file, 1400, 0.82)
    setRoomBlob(blob)
    setRoomPreview(URL.createObjectURL(blob))
  }
  async function handleCardFile(file) {
    const blob = await compressImage(file, 700, 0.88)
    setCardBlob(blob)
    setCardPreview(URL.createObjectURL(blob))
  }

  const fetchSuggestions = useCallback(async (query) => {
    if (query.length < 2) { setSuggestions([]); setShowSugg(false); return }
    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller
    const signal = controller.signal
    setLoadingSugg(true)
    try {
      const acceptLang = langRef.current === 'en' ? 'en' : 'zh,en'
      const base = `format=json&limit=6&addressdetails=1&accept-language=${acceptLang}`
      const r1 = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&${base}`, { signal })
      if (signal.aborted) return
      const d1 = await r1.json()
      if (signal.aborted) return
      const r2 = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query + ' hotel')}&${base}`, { signal })
      if (signal.aborted) return
      const d2 = await r2.json()
      if (signal.aborted) return
      const seen = new Set()
      const results = [...d1, ...d2].filter(item => {
        if (seen.has(item.place_id)) return false
        seen.add(item.place_id); return true
      }).slice(0, 7)
      setSuggestions(results)
      setShowSugg(results.length > 0)
    } catch (e) {
      if (e.name !== 'AbortError') { setSuggestions([]); setShowSugg(false) }
    } finally {
      if (!signal.aborted) setLoadingSugg(false)
    }
  }, [])

  const fetchAddrSuggestions = useCallback(async (query) => {
    if (query.length < 3) { setAddrSugg([]); setShowAddrSugg(false); return }
    if (addrAbortRef.current) addrAbortRef.current.abort()
    const controller = new AbortController()
    addrAbortRef.current = controller
    const signal = controller.signal
    setLoadingAddr(true)
    try {
      const acceptLang = langRef.current === 'en' ? 'en' : 'zh,en'
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=6&addressdetails=1&accept-language=${acceptLang}`,
        { signal }
      )
      if (signal.aborted) return
      const data = await res.json()
      if (signal.aborted) return
      setAddrSugg(data)
      setShowAddrSugg(data.length > 0)
    } catch (e) {
      if (e.name !== 'AbortError') { setAddrSugg([]); setShowAddrSugg(false) }
    } finally {
      if (!signal.aborted) setLoadingAddr(false)
    }
  }, [])

  function pickAddrSuggestion(item) {
    const addr = item.address || {}
    const city = addr.city || addr.town || addr.county || addr.state || addr.country || ''
    const hotelName = item.display_name.split(',')[0].trim()
    const streetAddress = [
      addr.house_number && addr.road ? `${addr.house_number} ${addr.road}` : addr.road,
      addr.city || addr.town || addr.county,
      addr.state, addr.postcode, addr.country,
    ].filter(Boolean).join(', ')
    if (!form.name.trim()) set('name', hotelName)
    set('city', city)
    set('address', streetAddress)
    setSelectedGeo({ lat: parseFloat(item.lat), lon: parseFloat(item.lon) })
    setAddrSugg([])
    setShowAddrSugg(false)
    setActiveAddrSugg(-1)
  }

  function handleNameChange(e) {
    const val = e.target.value
    set('name', val)
    setSelectedGeo(null)
    setActiveSugg(-1)
    clearTimeout(debounceRef.current)
    if (val.trim().length < 2) { setSuggestions([]); setShowSugg(false); return }
    debounceRef.current = setTimeout(() => fetchSuggestions(val.trim()), 450)
  }

  function pickSuggestion(item) {
    const addr = item.address || {}
    const city = addr.city || addr.town || addr.county || addr.state || addr.country || ''
    const hotelName = item.display_name.split(',')[0].trim()
    const streetAddress = [
      addr.house_number && addr.road ? `${addr.house_number} ${addr.road}` : addr.road,
      addr.city || addr.town || addr.county,
      addr.state, addr.postcode, addr.country,
    ].filter(Boolean).join(', ')
    set('name', hotelName)
    set('city', city)
    set('address', streetAddress)
    setSelectedGeo({ lat: parseFloat(item.lat), lon: parseFloat(item.lon) })
    nominatimNameRef.current = item.display_name
    setSuggestions([])
    setShowSugg(false)
    setActiveSugg(-1)
  }

  function handleKeyDown(e) {
    if (!showSugg || !suggestions.length) return
    if (e.key === 'ArrowDown')  { e.preventDefault(); setActiveSugg(i => Math.min(i + 1, suggestions.length - 1)) }
    else if (e.key === 'ArrowUp')   { e.preventDefault(); setActiveSugg(i => Math.max(i - 1, -1)) }
    else if (e.key === 'Enter' && activeSugg >= 0) { e.preventDefault(); pickSuggestion(suggestions[activeSugg]) }
    else if (e.key === 'Escape') setShowSugg(false)
  }

  function formatAddress(item) {
    const addr = item.address || {}
    return [addr.road, addr.city || addr.town || addr.county, addr.state, addr.country].filter(Boolean).join(', ')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.city.trim() || !form.date) {
      setError(t.errorRequired); return
    }
    setError('')
    setSubmitting(true)
    try {
      let geo = selectedGeo
      if (!geo && form.address.trim()) geo = await geocodeCity(form.address.trim())
      if (!geo) geo = await geocodeCity(form.city)
      const cityZh = await reverseGeocode(geo.lat, geo.lon, 'zh')
      const cityEn = await reverseGeocode(geo.lat, geo.lon, 'en')
      const brand  = matchBrand(form.name) || matchBrand(nominatimNameRef.current)
      const payload = {
        ...(initial || {}),
        ...form,
        name:   form.name.trim(),
        city:   cityZh || form.city.trim(),
        cityEn: cityEn || form.city.trim(),
        lat: geo.lat, lon: geo.lon,
        brand: brand || null,
        hasRoomPhoto: !!(roomBlob || initial?.hasRoomPhoto),
        hasCardPhoto: !!(cardBlob || initial?.hasCardPhoto),
        hasStampIcon: !!(stampBlob || initial?.hasStampIcon),
      }
      if (isEditing) onUpdate(payload, roomBlob, cardBlob, stampBlob)
      else onAdd(payload, roomBlob, cardBlob, stampBlob)
    } catch {
      setError(t.errorGeo)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="form-wrapper">
      <h2>{isEditing ? t.formEditTitle : t.formTitle}</h2>
      <form className="add-form" onSubmit={handleSubmit}>

        {/* Photos */}
        <div className="photo-row">
          <PhotoUpload
            label={t.labelRoomPhoto}
            hint={t.hintRoomPhoto}
            preview={roomPreview}
            onFile={handleRoomFile}
            onRemove={() => { setRoomBlob(null); setRoomPreview(null) }}
            aspectClass="photo-room"
          />
          <PhotoUpload
            label={t.labelCardPhoto}
            hint={t.hintCardPhoto}
            preview={cardPreview}
            onFile={handleCardFile}
            onRemove={() => { setCardBlob(null); setCardPreview(null) }}
            aspectClass="photo-card"
          />
        </div>

        <label>
          <span>{t.labelName} <span className="required">*</span></span>
          <div className="autocomplete-wrap" ref={wrapperRef}>
            <div className="input-with-icon">
              <input
                type="text" value={form.name}
                onChange={handleNameChange} onKeyDown={handleKeyDown}
                onFocus={() => suggestions.length > 0 && setShowSugg(true)}
                placeholder={t.placeholderName} maxLength={80} autoComplete="off"
              />
              {loadingSugg && <span className="input-spinner" />}
            </div>
            {showSugg && suggestions.length > 0 && (
              <ul className="sugg-list">
                {suggestions.map((item, i) => (
                  <li key={item.place_id} className={`sugg-item ${activeSugg === i ? 'active' : ''}`} onMouseDown={() => pickSuggestion(item)}>
                    <span className="sugg-icon">🏨</span>
                    <span className="sugg-text">
                      <span className="sugg-name">{item.display_name.split(',')[0]}</span>
                      <span className="sugg-addr">{formatAddress(item)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </label>

        <div>
          <button type="button" className="addr-toggle" onClick={() => setShowAddress(v => !v)}>
            {showAddress ? '▾ ' : '▸ '}{lang === 'zh' ? '搜不到酒店？用地址查找' : "Can't find it? Search by address"}
          </button>
          {showAddress && (
            <div className="autocomplete-wrap addr-wrap" ref={addrWrapperRef} style={{ marginTop: 10 }}>
              <div className="input-with-icon">
                <input
                  type="text" value={form.address}
                  onChange={e => {
                    set('address', e.target.value)
                    setSelectedGeo(null)
                    clearTimeout(addrDebounceRef.current)
                    setActiveAddrSugg(-1)
                    addrDebounceRef.current = setTimeout(() => fetchAddrSuggestions(e.target.value.trim()), 450)
                  }}
                  onKeyDown={e => {
                    if (!showAddrSugg || !addrSugg.length) return
                    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveAddrSugg(i => Math.min(i+1, addrSugg.length-1)) }
                    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveAddrSugg(i => Math.max(i-1, -1)) }
                    else if (e.key === 'Enter' && activeAddrSugg >= 0) { e.preventDefault(); pickAddrSuggestion(addrSugg[activeAddrSugg]) }
                    else if (e.key === 'Escape') setShowAddrSugg(false)
                  }}
                  onFocus={() => addrSugg.length > 0 && setShowAddrSugg(true)}
                  placeholder={t.placeholderAddress} maxLength={120} autoComplete="off"
                />
                {loadingAddr && <span className="input-spinner" />}
              </div>
              {showAddrSugg && addrSugg.length > 0 && (
                <ul className="sugg-list">
                  {addrSugg.map((item, i) => (
                    <li key={item.place_id} className={`sugg-item ${activeAddrSugg === i ? 'active' : ''}`}
                      onMouseDown={() => pickAddrSuggestion(item)}>
                      <span className="sugg-icon">📍</span>
                      <span className="sugg-text">
                        <span className="sugg-name">{item.display_name.split(',')[0]}</span>
                        <span className="sugg-addr">{formatAddress(item)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <label>
          <span>{t.labelCity} <span className="required">*</span></span>
          <input type="text" value={form.city}
            onChange={e => { set('city', e.target.value); setSelectedGeo(null) }}
            placeholder={t.placeholderCity} maxLength={60} />
        </label>

        <div className="date-range-row">
          <label>
            <span>{t.labelDate} <span className="required">*</span></span>
            <input type="date" value={form.date} onChange={e => set('date', e.target.value)} />
          </label>
          <label>
            {t.labelCheckOut}
            <input type="date" value={form.checkOut} min={form.date}
              onChange={e => set('checkOut', e.target.value)} />
          </label>
        </div>

        <label>
          {t.labelNotes}
          <textarea value={form.notes} onChange={e => set('notes', e.target.value)}
            placeholder={t.placeholderNotes} rows={2} maxLength={200} />
        </label>

        <div className="emoji-picker">
          <div className="emoji-picker-header">
            <span className="emoji-label">{t.labelEmoji}</span>
            {editingFavs
              ? <button type="button" className="favs-done-btn" onClick={() => { setEditingFavs(false); setShowMoreIcons(false) }}>完成</button>
              : <button type="button" className="favs-edit-btn" onClick={() => { setEditingFavs(true); setShowMoreIcons(true) }}>编辑</button>
            }
          </div>

          {editingFavs && (
            <p className="favs-hint">点击勾选固定在前排（最多 8 个，已选 {pinnedIcons.length}/8）</p>
          )}

          <div className="emoji-grid">
            {(editingFavs ? ICON_KEYS : showMoreIcons ? ICON_KEYS : pinnedIcons).map(key => {
              const isSelected = form.emoji === key && !stampPreview
              const isPinned = pinnedIcons.includes(key)
              return (
                <button key={key} type="button"
                  className={`emoji-opt ${isSelected && !editingFavs ? 'selected' : ''} ${editingFavs && isPinned ? 'pinned' : ''}`}
                  onClick={() => editingFavs ? togglePin(key) : (set('emoji', key), setStampBlob(null), setStampPreview(null))}
                >
                  <IconDisplay name={key} size={20} color={isSelected && !editingFavs ? '#4A6747' : isPinned && editingFavs ? '#4A6747' : '#A0B8A0'} />
                  {editingFavs && isPinned && <span className="pin-check">✓</span>}
                </button>
              )
            })}

            {!editingFavs && (
              <button type="button" className="emoji-opt emoji-opt-more"
                onClick={() => setShowMoreIcons(v => !v)}
              >
                <span style={{ fontSize: 12, color: '#A0B8A0' }}>{showMoreIcons ? '收起' : '更多'}</span>
              </button>
            )}

            <input ref={stampInputRef} type="file" accept="image/*" style={{ display: 'none' }}
              onChange={e => { if (e.target.files[0]) handleStampFile(e.target.files[0]) }} />
            <button type="button"
              className={`emoji-opt emoji-opt-upload ${stampPreview ? 'selected' : ''}`}
              onClick={() => stampInputRef.current.click()}
            >
              {stampPreview
                ? <img src={stampPreview} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 6 }} alt="" />
                : <span style={{ fontSize: 18, color: '#aaa' }}>＋</span>}
            </button>
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={onCancel}>{t.btnCancel}</button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? t.btnSubmitting : isEditing ? t.btnUpdate : t.btnSubmit}
          </button>
        </div>
      </form>
    </div>
  )
}

async function geocodeCity(city) {
  const res  = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`)
  const data = await res.json()
  if (!data.length) throw new Error('not found')
  return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) }
}

async function reverseGeocode(lat, lon, lang) {
  const res  = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=${lang}&zoom=10`)
  const data = await res.json()
  const a    = data.address || {}
  return a.city || a.town || a.county || a.state || ''
}
