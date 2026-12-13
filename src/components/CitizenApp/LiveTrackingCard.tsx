import React, { useEffect, useRef } from 'react';
import { EmergencyAlert, LanguageCode } from '../../types';
import L from 'leaflet';
import { useTranslation } from '../../i18n';
import {
  Ambulance,
  PhoneCall,
  Clock,
  Navigation as NavIcon,
  ShieldCheck,
  Building2,
  AlertOctagon,
} from 'lucide-react';

interface LiveTrackingCardProps {
  alert: EmergencyAlert;
  language: LanguageCode;
  onCancel: (id: string) => void;
}

export const LiveTrackingCard: React.FC<LiveTrackingCardProps> = ({
  alert,
  onCancel,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const responderMarkerRef = useRef<L.Marker | null>(null);
  const routePolylineRef = useRef<L.Polyline | null>(null);
  const { t } = useTranslation();

  const { assignedResponder, assignedHospital, location, estimatedArrivalMinutes } = alert;

  // Initialize or update interactive Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const citizenLat = location.latitude;
      const citizenLng = location.longitude;

      const map = L.map(mapContainerRef.current, {
        center: [citizenLat, citizenLng],
        zoom: 14,
        zoomControl: false,
        attributionControl: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map);

      // Custom pulse icon for Citizen in Distress
      const citizenIcon = L.divIcon({
        className: 'custom-citizen-marker',
        html: `
          <div class="relative flex items-center justify-center w-8 h-8">

            <span class="relative w-8 h-8 bg-critical border-2 border-white rounded-full flex items-center justify-center text-xs text-white font-semibold  ">SOS</span>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      L.marker([citizenLat, citizenLng], { icon: citizenIcon })
        .addTo(map)
        .bindPopup('<b>Distress Origin (Locked)</b><br/>Emergency in progress');

      // Accuracy circle
      L.circle([citizenLat, citizenLng], {
        radius: location.accuracy || 20,
        color: '#f43f5e',
        fillColor: '#f43f5e',
        fillOpacity: 0.15,
        weight: 1,
      }).addTo(map);

      // Hospital Marker
      if (assignedHospital) {
        const hospitalIcon = L.divIcon({
          className: 'custom-hosp-marker',
          html: `
            <div class="w-7 h-7 bg-foreground border-2 border-white rounded-lg flex items-center justify-center text-white font-semibold  text-xs">
              H
            </div>
          `,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });
        L.marker([assignedHospital.latitude, assignedHospital.longitude], { icon: hospitalIcon })
          .addTo(map)
          .bindPopup(`<b>${assignedHospital.name}</b><br/>Trauma Unit Level ${assignedHospital.traumaLevel}`);
      }

      // Responder Marker
      if (assignedResponder) {
        const respLat = assignedResponder.currentLocation.latitude;
        const respLng = assignedResponder.currentLocation.longitude;

        const ambulanceIcon = L.divIcon({
          className: 'custom-ambulance-marker',
          html: `
            <div class="relative flex items-center justify-center w-8 h-8">

              <span class="relative w-7 h-7 bg-ready border-2 border-white rounded-full flex items-center justify-center text-xs text-white ">EMS</span>
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        const respMarker = L.marker([respLat, respLng], { icon: ambulanceIcon })
          .addTo(map)
          .bindPopup(`<b>${assignedResponder.name}</b><br/>Driver: ${assignedResponder.driverName}`);
        responderMarkerRef.current = respMarker;

        // Route Polyline connecting Responder -> Citizen -> Hospital
        const routePoints: [number, number][] = [
          [respLat, respLng],
          [citizenLat, citizenLng],
        ];
        if (assignedHospital) {
          routePoints.push([assignedHospital.latitude, assignedHospital.longitude]);
        }

        const polyline = L.polyline(routePoints, {
          color: '#10B981',
          weight: 4,
          dashArray: '6, 6',
          opacity: 0.9,
        }).addTo(map);
        routePolylineRef.current = polyline;

        // Fit map bounds
        map.fitBounds(L.latLngBounds(routePoints), { padding: [30, 30] });
      }

      mapInstanceRef.current = map;
    } else if (assignedResponder && responderMarkerRef.current) {
      // Update dynamic responder position
      const newLat = assignedResponder.currentLocation.latitude;
      const newLng = assignedResponder.currentLocation.longitude;
      responderMarkerRef.current.setLatLng([newLat, newLng]);

      if (routePolylineRef.current) {
        const citizenLat = location.latitude;
        const citizenLng = location.longitude;
        routePolylineRef.current.setLatLngs([
          [newLat, newLng],
          [citizenLat, citizenLng],
          ...(assignedHospital ? [[assignedHospital.latitude, assignedHospital.longitude] as [number, number]] : []),
        ]);
      }
    }
  }, [assignedResponder, assignedHospital, location]);

  const isDispatched = ['DISPATCHED', 'EN_ROUTE', 'ON_SCENE'].includes(alert.status);

  const stages = [
    { label: 'Alerting', done: true },
    { label: 'Locked', done: true },
    { label: 'Dispatched', done: isDispatched },
    { label: 'En Route', done: alert.status === 'EN_ROUTE' || alert.status === 'ON_SCENE' },
  ];

  return (
    <div className="panel overflow-hidden">
      <div className="panel-body">

        <div className="bg-muted p-4 border-b border-border">
          <div className="flex items-center justify-between gap-1 mb-3">
            {stages.map((stage, idx) => (
              <React.Fragment key={idx}>
                <div className="flex flex-col items-center">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold border transition-colors ${
                      stage.done
                        ? 'bg-ready border-border text-white '
                        : 'bg-muted border-border text-muted-foreground'
                    }`}
                  >
                    {stage.done ? '✓' : idx + 1}
                  </div>
                  <span className="text-xs font-semibold text-muted-foreground mt-1">{stage.label}</span>
                </div>
                {idx < stages.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mb-4 transition-colors ${
                      stages[idx + 1].done ? 'bg-ready  ' : 'bg-muted'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Status Banner — changes based on phase */}
          {alert.status === 'AWAITING_DISPATCH' ? (
            <div className="bg-attention-soft border border-border rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 shrink-0 rounded-xl bg-attention-soft border border-attention flex items-center justify-center text-attention">
                  <ShieldCheck className="w-4 h-4 text-attention" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-attention">
                    Hospital alerted
                  </div>
                  <div className="text-sm font-semibold text-foreground">
                    Awaiting dispatch confirmation from ER staff
                  </div>
                </div>
              </div>
              <span className="text-xs font-semibold bg-attention-soft text-attention px-3 py-1 rounded-md border border-attention flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-attention-soft"></span>
                Pending dispatch
              </span>
            </div>
          ) : (
            <div className="bg-ready-soft border border-border rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 shrink-0 rounded-xl bg-ready-soft border border-ready flex items-center justify-center text-ready">
                  <Clock className="w-4 h-4 text-ready" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-ready">
                    {t('track.ambulance_eta')}
                  </div>
                  <div className="text-xl font-semibold text-foreground flex items-center gap-2">
                    ~ {estimatedArrivalMinutes} {t('track.minutes')} <span className="text-xs font-normal text-muted-foreground font-sans">(MODERATE Traffic)</span>
                  </div>
                </div>
              </div>
              <div className="text-end">
                <span className="text-xs font-semibold bg-ready-soft text-ready px-3 py-1 rounded-md border border-ready flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-ready-soft"></span>
                  Priority 1 dispatch
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="relative h-64 w-full bg-card">
          <div ref={mapContainerRef} className="w-full h-full" />
          <div className="absolute top-2.5 right-2.5 z-[400] bg-muted backdrop-blur px-3 py-1 rounded-lg border border-border text-xs font-semibold text-foreground flex items-center gap-2">
            <NavIcon className="w-4 h-4 text-ready" />
            <span>Live fleet telemetry</span>
          </div>
        </div>

        {/* Responder & Hospital Details */}
        <div className="p-4 sm:p-4 space-y-3 bg-muted">
          {assignedResponder && (
            <div className="bg-muted rounded-xl p-3 border border-border flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 shrink-0 rounded-xl bg-muted border border-border flex items-center justify-center text-lg">
                  <Ambulance className="size-4" />
                </div>
                <div>
                  <div className="font-semibold text-xs text-foreground flex items-center gap-2">
                    <span>{assignedResponder.name}</span>
                    <span className="text-xs px-2 py-1 rounded bg-critical-soft text-critical border border-border font-semibold">
                      {assignedResponder.type}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Driver: <span className="text-foreground font-medium">{assignedResponder.driverName}</span> &bull; Veh: <span className="text-muted-foreground">{assignedResponder.vehicleNumber}</span>
                  </div>
                </div>
              </div>

              <a
                href={`tel:${assignedResponder.contactNumber}`}
                className="px-3 py-2 bg-ready hover:bg-foreground text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Call crew</span>
              </a>
            </div>
          )}

          {assignedHospital && (
            <div className="bg-muted rounded-xl p-3 border border-border flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                <div>
                  <div className="font-semibold text-foreground text-xs">{assignedHospital.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {assignedHospital.area} &bull; Trauma L{assignedHospital.traumaLevel} &bull; {assignedHospital.icuBedsAvailable} ICU Beds Avail
                  </div>
                </div>
              </div>
              <span className="text-xs font-semibold text-ready bg-ready-soft px-2 py-1 rounded border border-border">
                Trauma notified
              </span>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="w-4 h-4 text-ready" />
              <span>Incident ID: <strong className="text-foreground">{alert.id}</strong></span>
            </div>

            <button
              onClick={() => onCancel(alert.id)}
              className="px-3 py-2 bg-white hover:bg-muted hover:text-critical text-muted-foreground rounded-lg text-xs font-semibold border border-border flex items-center gap-1 transition-colors cursor-pointer"
            >
              <AlertOctagon className="w-4 h-4 text-critical" />
              <span>Cancel SOS</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
