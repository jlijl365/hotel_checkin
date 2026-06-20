import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useLang } from '../LangContext'
import { ICONS } from '../icons'
import { renderToStaticMarkup } from 'react-dom/server'
import { formatDateRange } from '../utils/dateUtils'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const TIER_BANDS = {
  ULTRA_LUXURY:   'high',
  LUXURY:         'high',
  UPPER_UPSCALE:  'high',
  UPSCALE:        'mid',
  UPPER_MIDSCALE: 'mid',
  MIDSCALE:       'low',
  ECONOMY:        'low',
  INDEPENDENT:    'low',
}

const BAND_STYLE = {
  high: { bg: '#F5EDD8', border: '#C8A84B', icon: '#8A6A1A' },
  mid:  { bg: '#F0F4EE', border: '#4A6747', icon: '#4A6747' },
  low:  { bg: '#E8EEF4', border: '#7A96A8', icon: '#4A6880' },
}

function makeIcon(emojiKey, tier) {
  const band = TIER_BANDS[tier] || 'mid'
  const { bg, border, icon: iconColor } = BAND_STYLE[band]
  const IconComp = ICONS[emojiKey]
  const inner = IconComp
    ? renderToStaticMarkup(<IconComp size={22} color={iconColor} />)
    : `<span style="font-size:22px;line-height:1">${emojiKey || '🏨'}</span>`
  return L.divIcon({
    className: '',
    html: `<div style="width:36px;height:36px;background:${bg};border:2px solid ${border};border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.18);cursor:pointer">${inner}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -22],
  })
}

export default function HotelMap({ hotels }) {
  const { t, lang } = useLang()
  const withGeo = hotels.filter(h => h.lat && h.lon)
  const center = withGeo.length
    ? [withGeo.reduce((s, h) => s + h.lat, 0) / withGeo.length,
       withGeo.reduce((s, h) => s + h.lon, 0) / withGeo.length]
    : [35, 105]

  return (
    <div className="map-wrapper">
      {withGeo.length === 0 && <div className="map-empty-tip">{t.mapEmptyTip}</div>}
      <MapContainer center={center} zoom={withGeo.length ? 5 : 4} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          key={lang}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
          url={lang === 'en'
            ? 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'
            : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'}
        />
        {withGeo.map(hotel => {
          const IconComp = ICONS[hotel.emoji]
          const city = lang === 'en' ? (hotel.cityEn || hotel.city) : hotel.city
          const dateStr = formatDateRange(hotel.date, hotel.checkOut, lang)
          return (
            <Marker key={hotel.id} position={[hotel.lat, hotel.lon]} icon={makeIcon(hotel.emoji, hotel.brand?.tier)}>
              <Popup className="custom-popup" minWidth={200}>
                <div className="map-popup">
                  <div className="map-popup-icon">
                    {IconComp
                      ? <IconComp size={18} color="#4A6747" />
                      : <span style={{ fontSize: 18 }}>{hotel.emoji}</span>
                    }
                  </div>
                  <div className="map-popup-body">
                    <div className="map-popup-name">{hotel.name}</div>
                    <div className="map-popup-city">{city}</div>
                    <div className="map-popup-date">{dateStr}</div>
                    {hotel.notes && <div className="map-popup-notes">{hotel.notes}</div>}
                  </div>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}
