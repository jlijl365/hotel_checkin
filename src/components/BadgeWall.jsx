import { useState, useEffect } from 'react'
import { useLang } from '../LangContext'
import { TIERS, matchBrand } from '../brandData'
import { getPhoto } from '../utils/photoStorage'
import { IconDisplay } from '../icons'
import { formatDateRange } from '../utils/dateUtils'

const CARD_PALETTE = [
  '#BDD0B8', // sage green
  '#C4B8CC', // dusty lavender
  '#C8C2B4', // warm oat
  '#B4C8C0', // seafoam
  '#CABDB4', // blush rose
  '#B0C4CB', // morning sky
  '#C2CDB8', // pale eucalyptus
  '#C8BEC8', // soft mauve
]

function cardColor(id) {
  const n = [...(id || 'x')].reduce((a, c) => a + c.charCodeAt(0), 0)
  return CARD_PALETTE[n % CARD_PALETTE.length]
}

function useHotelPhotos(hotelId, hasRoom, hasCard, hasStamp) {
  const [roomUrl,  setRoomUrl]  = useState(null)
  const [cardUrl,  setCardUrl]  = useState(null)
  const [stampUrl, setStampUrl] = useState(null)
  useEffect(() => {
    if (hasRoom)  getPhoto(hotelId, 'room').then(b  => b && setRoomUrl(URL.createObjectURL(b)))
    if (hasCard)  getPhoto(hotelId, 'card').then(b  => b && setCardUrl(URL.createObjectURL(b)))
    if (hasStamp) getPhoto(hotelId, 'stamp').then(b => b && setStampUrl(URL.createObjectURL(b)))
  }, [hotelId, hasRoom, hasCard, hasStamp])
  return { roomUrl, cardUrl, stampUrl }
}


function BrandPopover({ b, tierInfo, lang, onClose }) {
  return (
    <div className="brand-popover-backdrop" onClick={onClose}>
      <div className="brand-popover" onClick={e => e.stopPropagation()}>
        <div className="brand-popover-header">
          <span className="brand-popover-name">{b.name}</span>
          {tierInfo && <span className="brand-popover-tier">{lang === 'en' ? tierInfo.label : tierInfo.labelZh}</span>}
          <button className="brand-popover-close" onClick={onClose}>×</button>
        </div>
        <div className="brand-popover-row">
          <span className="bd-label">{lang === 'en' ? 'Owner' : '母公司'}</span>
          <span className="bd-value">{b.parent}</span>
        </div>
        {b.parentNote && <div className="brand-popover-note">{b.parentNote}</div>}
      </div>
    </div>
  )
}

function HotelCard({ hotel, onDelete, onEdit, lang, t }) {
  const { roomUrl, cardUrl, stampUrl } = useHotelPhotos(hotel.id, hotel.hasRoomPhoto, hotel.hasCardPhoto, hotel.hasStampIcon)
  const [confirm,  setConfirm]  = useState(false)
  const [showBrand, setShowBrand] = useState(false)
  const b        = hotel.brand || matchBrand(hotel.name)
  const tierInfo = b ? TIERS[b.tier] : null
  const isUltra  = b?.tier === 'ULTRA_LUXURY'
  const city     = lang === 'en' ? (hotel.cityEn || hotel.city) : hotel.city
  const dateStr  = formatDateRange(hotel.date, hotel.checkOut, lang)
  const color    = cardColor(hotel.id)

  return (
    <div
      className={`badge-card ${roomUrl ? 'has-photo' : 'no-photo'}${isUltra ? ' ultra-lux' : ''}`}
      style={{ '--tier-color': tierInfo?.color || 'transparent', '--card-bg': color }}
    >
      {roomUrl ? (
        /* ── Photo card: full-bleed photo + colored text strip below ── */
        <>
          <div className="card-photo-wrap">
            <img src={roomUrl} className="card-bg" alt="" />
            <div className="card-photo-overlay" />
            {cardUrl && <img src={cardUrl} className="card-keycard" alt="key card" />}
          </div>
          <div className="card-text-below">
            <h3 className="card-name-dark">{hotel.name}</h3>
            <p className="card-city-dark">{city}</p>
            <p className="card-date-dark">{dateStr}</p>
          </div>
        </>
      ) : (
        /* ── No-photo: colored stamp card ── */
        <div className="card-stamp-body">
          <div className="card-stamp-top">
            <div className="card-stamp-box">
              {stampUrl
                ? <img src={stampUrl} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 4 }} alt="" />
                : <IconDisplay name={hotel.emoji || 'Hotel'} size={22} color="rgba(44,56,40,0.65)" />
              }
            </div>
            {tierInfo && (
              <span className="card-tier-label-dark">
                {lang === 'en' ? tierInfo.label : tierInfo.labelZh}
              </span>
            )}
          </div>
          <div className="card-stamp-content">
            <h3 className="card-name-dark">{hotel.name}</h3>
            <p className="card-city-dark">{city}</p>
            <p className="card-date-dark">{dateStr}</p>
          </div>
          {b && (
            <div className="card-brand-row-dark">
              <span className="card-brand-tag-dark">{b.name}</span>
              <button className="brand-expand-btn-dark" onClick={() => setShowBrand(true)}>▼</button>
            </div>
          )}
          {showBrand && <BrandPopover b={b} tierInfo={tierInfo} lang={lang} onClose={() => setShowBrand(false)} />}
          {hotel.notes && <p className="card-notes-dark">{hotel.notes}</p>}
        </div>
      )}

      {/* actions always on top */}
      {confirm ? (
        <div className="delete-confirm">
          <span>{t.deleteConfirm}</span>
          <button className="btn-del-yes" onClick={() => { onDelete(hotel.id); setConfirm(false) }}>{t.deleteYes}</button>
          <button className="btn-del-no"  onClick={() => setConfirm(false)}>{t.deleteNo}</button>
        </div>
      ) : (
        <div className="badge-actions">
          <button className="badge-edit"   onClick={() => onEdit(hotel)}>✎</button>
          <button className="badge-delete" onClick={() => setConfirm(true)}>×</button>
        </div>
      )}
    </div>
  )
}

export default function BadgeWall({ hotels, onDelete, onEdit }) {
  const { t, lang } = useLang()

  if (hotels.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🏨</div>
        <h3>{t.emptyTitle}</h3>
        <p>{t.emptyHint}</p>
      </div>
    )
  }

  const cities = [...new Set(hotels.map(h => h.city))].length
  return (
    <div className="badge-wall">
      <p className="wall-subtitle">{t.wallSummary(hotels.length, cities)}</p>
      <div className="badge-grid">
        {hotels.map(hotel => (
          <HotelCard key={hotel.id} hotel={hotel} onDelete={onDelete} onEdit={onEdit} lang={lang} t={t} />
        ))}
      </div>
    </div>
  )
}
