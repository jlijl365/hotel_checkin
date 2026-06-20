import { useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'
import AddHotelForm from './components/AddHotelForm'
import BadgeWall from './components/BadgeWall'
import HotelMap from './components/HotelMap'
import { useLang } from './LangContext'
import { savePhoto, deletePhotos } from './utils/photoStorage'
import './App.css'

const STORAGE_KEY = 'hotel-checkins'

export default function App() {
  const { t, lang, toggle } = useLang()
  const [hotels, setHotels] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [] } catch { return [] }
  })
  const [tab, setTab] = useState('badges')
  const [editingHotel, setEditingHotel] = useState(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(hotels))
  }, [hotels])

  async function addHotel(hotel, roomBlob, cardBlob, stampBlob) {
    const id = uuidv4()
    const entry = { ...hotel, id, checkedAt: new Date().toISOString() }
    if (roomBlob)  await savePhoto(id, 'room',  roomBlob)
    if (cardBlob)  await savePhoto(id, 'card',  cardBlob)
    if (stampBlob) await savePhoto(id, 'stamp', stampBlob)
    setHotels(prev => [entry, ...prev])
    setTab('badges')
  }

  async function updateHotel(hotel, roomBlob, cardBlob, stampBlob) {
    if (roomBlob)  await savePhoto(hotel.id, 'room',  roomBlob)
    if (cardBlob)  await savePhoto(hotel.id, 'card',  cardBlob)
    if (stampBlob) await savePhoto(hotel.id, 'stamp', stampBlob)
    setHotels(prev => prev.map(h => h.id === hotel.id ? hotel : h))
    setEditingHotel(null)
    setTab('badges')
  }

  async function deleteHotel(id) {
    await deletePhotos(id)
    setHotels(prev => prev.filter(h => h.id !== id))
  }

  function startEdit(hotel) {
    setEditingHotel(hotel)
    setTab('add')
  }

  const cities = [...new Set(hotels.map(h => h.city))].length

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-title">
            <h1>{t.appTitle}</h1>
            <p className="subtitle">{t.appSubtitle}</p>
          </div>
          <div className="header-right">
            <div className="stats-row">
              <div className="stat-chip">
                <span className="stat-num">{hotels.length}</span>
                <span className="stat-label">{t.statHotels}</span>
              </div>
              <div className="stat-chip">
                <span className="stat-num">{cities}</span>
                <span className="stat-label">{t.statCities}</span>
              </div>
            </div>
            <button className="lang-toggle" onClick={toggle} title="切换语言 / Switch language">
              {lang === 'zh' ? 'EN' : '中'}
            </button>
          </div>
        </div>
      </header>

      <nav className="tab-nav">
        <button className={tab === 'badges' ? 'active' : ''} onClick={() => setTab('badges')}>{t.tabBadges}</button>
        <button className={tab === 'map' ? 'active' : ''} onClick={() => setTab('map')}>{t.tabMap}</button>
        <button className={`add-btn ${tab === 'add' ? 'active' : ''}`} onClick={() => { setEditingHotel(null); setTab('add') }}>{t.tabAdd}</button>
      </nav>

      <main className="app-main">
        {tab === 'badges' && <BadgeWall hotels={hotels} onDelete={deleteHotel} onEdit={startEdit} />}
        {tab === 'map' && <HotelMap hotels={hotels} />}
        {tab === 'add' && (
          <AddHotelForm
            key={editingHotel?.id ?? 'new'}
            initial={editingHotel}
            onAdd={editingHotel ? undefined : addHotel}
            onUpdate={editingHotel ? updateHotel : undefined}
            onCancel={() => { setEditingHotel(null); setTab('badges') }}
          />
        )}
      </main>
    </div>
  )
}
