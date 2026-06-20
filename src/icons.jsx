const props = (size, color) => ({
  width: size, height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: color,
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
})

const Hotel = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <rect x="3" y="7" width="18" height="14" rx="1"/>
    <path d="M3 12h18"/>
    <rect x="7" y="15" width="3" height="3" rx="0.5"/>
    <rect x="14" y="15" width="3" height="3" rx="0.5"/>
    <path d="M10 7V5a2 2 0 0 1 4 0v2"/>
  </svg>
)

const Bed = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <path d="M3 9v9M3 14h18M21 9v9"/>
    <rect x="6" y="9" width="12" height="5" rx="1"/>
    <circle cx="9" cy="11.5" r="1" fill={color} stroke="none"/>
  </svg>
)

const Key = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <circle cx="8" cy="10" r="4"/>
    <path d="M12 10h8M18 10v3M15 10v2"/>
  </svg>
)

const Star = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17 5.8 21.3l2.4-7.4L2 9.4h7.6z"/>
  </svg>
)

const Leaf = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <path d="M6 20c0-7 4-13 14-15-1 8-5 13-14 15z"/>
    <path d="M6 20c2-3 5-6 8-8"/>
  </svg>
)

const Sun = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
  </svg>
)

const Moon = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>
  </svg>
)

const Mountain = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <path d="M3 20l6-12 4 6 3-4 5 10H3z"/>
    <path d="M13 8l1.5-2"/>
  </svg>
)

const Compass = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <circle cx="12" cy="12" r="9"/>
    <path d="M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z"/>
  </svg>
)

const Flower = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <circle cx="12" cy="12" r="2"/>
    <ellipse cx="12" cy="6" rx="1.5" ry="3" transform="rotate(0,12,12)"/>
    <ellipse cx="12" cy="6" rx="1.5" ry="3" transform="rotate(60,12,12)"/>
    <ellipse cx="12" cy="6" rx="1.5" ry="3" transform="rotate(120,12,12)"/>
    <ellipse cx="12" cy="6" rx="1.5" ry="3" transform="rotate(180,12,12)"/>
    <ellipse cx="12" cy="6" rx="1.5" ry="3" transform="rotate(240,12,12)"/>
    <ellipse cx="12" cy="6" rx="1.5" ry="3" transform="rotate(300,12,12)"/>
  </svg>
)

const Wave = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <path d="M2 10c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0 3 2 4.5 0"/>
    <path d="M2 15c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0 3 2 4.5 0"/>
  </svg>
)

const Plane = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 19-7z"/>
  </svg>
)

const Palm = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <path d="M12 20V10"/>
    <path d="M12 10c0-4 3-7 6-6-1 3-4 5-6 6z"/>
    <path d="M12 10c0-4-3-7-6-6 1 3 4 5 6 6z"/>
    <path d="M12 14c0-3 2-5 5-5-1 2-3 4-5 5z"/>
    <path d="M12 14c0-3-2-5-5-5 1 2 3 4 5 5z"/>
  </svg>
)

const MapPin = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <path d="M12 21c0 0-7-7-7-11a7 7 0 1 1 14 0c0 4-7 11-7 11z"/>
    <circle cx="12" cy="10" r="2.5"/>
  </svg>
)

const Camera = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <rect x="2" y="7" width="20" height="13" rx="2"/>
    <path d="M16 7l-2-4H10L8 7"/>
    <circle cx="12" cy="13" r="3"/>
  </svg>
)

const Castle = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <path d="M3 21V9l3-3 3 3V6h6v3l3-3 3 3v12H3z"/>
    <path d="M9 21v-6h6v6"/>
    <path d="M3 6V3M9 6V3M15 6V3M21 6V3"/>
  </svg>
)

const Lighthouse = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <path d="M9 21V8l3-6 3 6v13H9z"/>
    <path d="M6 21h12"/>
    <path d="M9 12h6"/>
    <path d="M4 8h3M17 8h3M3 5l3 2M18 7l3-2"/>
  </svg>
)

const Train = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <rect x="4" y="4" width="16" height="13" rx="2"/>
    <path d="M4 11h16"/>
    <path d="M8 17l-2 4M16 17l2 4M8 8h8"/>
    <circle cx="8.5" cy="14" r="1" fill={color} stroke="none"/>
    <circle cx="15.5" cy="14" r="1" fill={color} stroke="none"/>
  </svg>
)

const Ship = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <path d="M2 18c2-2 5-2 7 0s5 2 7 0 3-1 4 0"/>
    <path d="M5 14l2-9h10l2 9H5z"/>
    <path d="M12 5V2M9 2h6"/>
  </svg>
)

const Coffee = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <path d="M6 3v3M10 3v3M14 3v3"/>
    <path d="M4 8h13l-1.5 8a2 2 0 0 1-2 1.7H7.5a2 2 0 0 1-2-1.7L4 8z"/>
    <path d="M17 10h2a2 2 0 0 1 0 4h-2"/>
  </svg>
)

const Tent = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <path d="M3 20L12 4l9 16H3z"/>
    <path d="M9 20l3-7 3 7"/>
  </svg>
)

const Sunrise = ({ size = 22, color = 'currentColor' }) => (
  <svg {...props(size, color)}>
    <path d="M12 6V2M4.22 10.22l-1.42-1.42M1 18h2M21 18h2M19.78 10.22l1.42-1.42"/>
    <path d="M5 18a7 7 0 0 1 14 0"/>
    <path d="M2 18h20"/>
  </svg>
)

export const ICONS = {
  Hotel, Bed, Key, Star, Leaf, Sun, Moon, Mountain,
  Compass, Flower, Wave, Plane, Palm, MapPin, Camera,
  Castle, Lighthouse, Train, Ship, Coffee, Tent, Sunrise,
}

export const ICON_KEYS_DEFAULT = ['Hotel','Bed','Key','Star','Leaf','Sun','Moon','MapPin']
export const ICON_KEYS_MORE    = ['Moon','Mountain','Compass','Flower','Wave','Plane','Palm','Camera','Castle','Lighthouse','Train','Ship','Coffee','Tent','Sunrise']
export const ICON_KEYS = [...ICON_KEYS_DEFAULT, ...ICON_KEYS_MORE.filter(k => !ICON_KEYS_DEFAULT.includes(k))]

export function IconDisplay({ name, size = 20, color = 'currentColor' }) {
  const Icon = ICONS[name]
  if (Icon) return <Icon size={size} color={color} />
  return <span style={{ fontSize: size * 0.75, lineHeight: 1 }}>{name}</span>
}
