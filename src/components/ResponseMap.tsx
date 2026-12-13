import { useId } from 'react';
import { Ambulance, Hospital } from 'lucide-react';

const routes = [
  { id: 'RSQ-2841', name: 'HSR Layout', x: 318, y: 220, unit: [428, 173], hospital: [576, 100], path: 'M318 220 358 220 390 183 428 173 493 159 538 116 576 100' },
  { id: 'RSQ-2839', name: 'Indiranagar', x: 350, y: 48, unit: [390, 96], hospital: [474, 68], path: 'M350 48 368 86 390 96 449 78 474 68' },
  { id: 'RSQ-2837', name: 'Koramangala', x: 212, y: 144, unit: [255, 122], hospital: [302, 170], path: 'M212 144 255 122 277 133 302 170' },
  { id: 'RSQ-2834', name: 'Jayanagar', x: 76, y: 204, unit: [116, 162], hospital: [168, 190], path: 'M76 204 116 162 145 176 168 190' },
  { id: 'RSQ-2828', name: 'Whitefield', x: 668, y: 54, unit: [618, 68], hospital: [576, 100], path: 'M668 54 618 68 604 88 576 100' },
];

const roads = [
  'M-20 98 90 72 155 81 204 64 280 80 324 66 350 48 389 -10',
  'M-10 164 41 150 84 152 116 162 168 190 212 144 255 122 277 133 302 170 318 220 306 300',
  'M50 -10 90 72 84 152 76 204 88 310 M180 -10 155 81 212 144 235 208 205 300',
  'M-20 268 76 204 116 162 155 81 M168 190 235 208 318 220 358 220 390 183 428 173 493 159 538 116 576 100 604 88 618 68 668 54 735 16',
  'M308 -10 350 48 368 86 390 96 449 78 474 68 528 64 576 100 630 146 730 150',
  'M479 -20 474 68 493 159 532 206 564 300 M375 300 428 173 390 96 368 86 277 133',
  'M636 -20 618 68 630 146 608 192 532 206 460 257 358 220 M608 192 674 252 730 254',
];
type MapProps = {
  selectedId?: string;
  onSelect?: (id: string) => void;
  showUnits?: boolean;
  showHospitals?: boolean;
};

export function ResponseMap({ selectedId = routes[0].id, onSelect, showUnits = true, showHospitals = true }: MapProps) {
  const pattern = useId();
  const selected = routes.find(route => route.id === selectedId);
  return (
    <div className="route-map" dir="ltr" role="group" aria-label="Illustrative Bengaluru response routes">
      <svg viewBox="0 0 720 280" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          {[18, -12, -35].map((angle, i) => (
            <pattern key={angle} id={pattern + i} width="84" height="64" patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
              <rect width="84" height="64" fill="#e7e9e5" />
              <path d="M0 0H84V64H0ZM0 16H58V64M24 0V40H84M0 52H24M70 0V40" fill="none" stroke="#fdfdfb" strokeWidth="2" />
            </pattern>
          ))}
        </defs>
        <rect width="720" height="280" fill={`url(#${pattern}0)`} />
        <path d="M0 0H180L155 81 212 144 235 208 205 280H0Z M390 96 449 78 474 68 493 159 538 116 576 100 630 146 608 192 532 206 460 257 358 220 390 183 428 173Z" fill={`url(#${pattern}1)`} />
        <path d="M180 0H636L618 68 576 100 528 64 474 68 390 96 277 133 255 122 212 144 155 81Z" fill={`url(#${pattern}2)`} />
        <path fill="#c9ddc7" d="M93 74 138 80 133 97 116 108 89 102Z M302 20 315 39 282 53 258 39Z M524 212 539 245 507 253 496 231Z M44 226 69 211 78 268 52 264Z M643 103 694 89 700 106 666 121Z" />
        <path fill="#aed4dd" d="M401 111Q425 99 439 105T475 103L483 128Q458 143 452 135T420 142Z M536 57Q540 33 566 33L583 49 572 72Z M125 222 148 212Q170 219 158 230L131 244Z M253 250Q279 236 291 249L285 271 274 262 257 268Z" />
        {[9, 6].map(width => (
          <g key={width} fill="none" stroke={width === 9 ? '#d3d8d3' : '#fff'} strokeWidth={width} strokeLinejoin="round">
            {roads.map(d => <path key={d} d={d} />)}
          </g>
        ))}
        {selected && <path d={selected.path} fill="none" stroke="#cf4d12" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />}
      </svg>
      {routes.map(({ id, x, y, name }) => (
        <div key={id} className="route-stop" style={{ left: x / 7.2 + '%', top: y / 2.8 + '%' }}>
          {onSelect ? (
            <button type="button" aria-pressed={selectedId === id} onClick={() => onSelect(id)} aria-label={`${id} · ${name}`} />
          ) : id === selectedId && <i />}
          <span>{name}</span>
        </div>
      ))}
      {selected && <>
        {showUnits && <span className="map-marker" style={{ left: selected.unit[0] / 7.2 + '%', top: selected.unit[1] / 2.8 + '%' }}><Ambulance /></span>}
        {showHospitals && <span className="map-marker hospital-marker" style={{ left: selected.hospital[0] / 7.2 + '%', top: selected.hospital[1] / 2.8 + '%' }}><Hospital /></span>}
      </>}
    </div>
  );
}
