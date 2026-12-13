import React, { useState } from 'react';
import { useResqLink } from '../../context/ResqLinkContext';
import {
  Bed,
  Wind,
  Phone,
  Shield,
  Search,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';
import { calculateHaversineDistanceMeters } from '../../services/locationLockService';

export const NearbyHospitalDirectory: React.FC = () => {
  const { hospitals, currentLocation, selectedPreset, hospitalStatuses } = useResqLink();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTraumaLevel, setFilterTraumaLevel] = useState<number | 'ALL'>('ALL');

  const userCoord = currentLocation || {
    latitude: selectedPreset.latitude,
    longitude: selectedPreset.longitude,
  };

  const hospitalsWithDistance = hospitals.map((hospital) => {
    const distanceMeters = calculateHaversineDistanceMeters(
      userCoord.latitude,
      userCoord.longitude,
      hospital.latitude,
      hospital.longitude
    );
    const distanceKm = distanceMeters / 1000;
    const status = hospitalStatuses[hospital.id];
    return {
      ...hospital,
      distanceKm: parseFloat(distanceKm.toFixed(1)),
      divertStatus: status?.divertStatus ?? false,
      traumaTeamStandby: status?.traumaTeamStandby ?? true,
    };
  });

  const filteredHospitals = hospitalsWithDistance
    .filter((h) => {
      const matchesSearch =
        h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        h.area.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTrauma =
        filterTraumaLevel === 'ALL' || h.traumaLevel === filterTraumaLevel;
      return matchesSearch && matchesTrauma;
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);

  return (
    <div className="space-y-4">
      {/* Search & Filter Header Bar */}
      <div className="panel">
        <div className="panel-body p-4 sm:p-4 flex flex-wrap items-center justify-between gap-3 bg-card">
          <div className="flex-1 min-w-[240px] relative">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search Bengaluru ER centers, trauma hospitals, or wards..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-muted border border-border text-foreground text-xs pl-9 pr-3 py-2 rounded-xl focus-visible:outline-action focus:border-critical placeholder-slate-500"
            />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-xs text-muted-foreground font-semibold">Trauma tier:</span>
            {(['ALL', 1, 2] as const).map((tier) => (
              <button
                key={tier}
                onClick={() => setFilterTraumaLevel(tier)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  filterTraumaLevel === tier
                    ? 'bg-foreground text-white'
                    : 'bg-muted text-muted-foreground hover:bg-muted hover:text-foreground border border-border'
                }`}
              >
                {tier === 'ALL' ? 'All levels' : `Level ${tier}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Hospital Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredHospitals.map((hospital) => {
          const isCriticalBed = hospital.icuBedsAvailable <= 3;
          const isFull = hospital.icuBedsAvailable === 0 || hospital.divertStatus;

          return (
            <div
              key={hospital.id}
              className={`panel transition-transform duration-200 hover:-translate-y-0.5 ${
                isFull ? 'opacity-85' : ''
              }`}
            >
              <div
                className={`panel-body p-4 flex flex-col justify-between h-full space-y-4 relative overflow-hidden ${
                  isFull ? 'bg-attention-soft' : 'bg-card'
                }`}
              >
                {/* Divert Warning Bar */}
                {isFull && (
                  <div className="absolute top-0 right-0 left-0 bg-attention-soft border-b border-attention px-3 py-1 text-xs font-semibold text-attention flex items-center justify-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    <span>{hospital.divertStatus ? 'ER diverting' : 'ICU at capacity'}</span>
                  </div>
                )}

                <div className={`space-y-3 ${isFull ? 'pt-3' : ''}`}>
                  {/* Top Meta */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-foreground line-clamp-1">{hospital.name}</h3>
                      <p className="text-xs text-muted-foreground">{hospital.area}</p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold px-2 py-1 rounded-lg bg-muted border border-border text-critical">
                      {hospital.distanceKm} km
                    </span>
                  </div>

                  {/* Bed & Trauma Badges */}
                  <div className="grid grid-cols-2 gap-2">
                    {/* ICU Beds Status */}
                    <div
                      className={`p-3 rounded-xl border flex items-center gap-2 ${
                        hospital.icuBedsAvailable > 8
                          ? 'bg-ready-soft border-border text-ready'
                          : hospital.icuBedsAvailable > 0
                          ? 'bg-attention-soft border-border text-attention'
                          : 'bg-critical-soft border-border text-critical'
                      }`}
                    >
                      <Bed className="w-4 h-4 shrink-0" />
                      <div>
                        <div className="text-xs font-semibold opacity-80">
                          ICU beds
                        </div>
                        <div className="text-sm font-semibold">{hospital.icuBedsAvailable} OPEN</div>
                      </div>
                    </div>

                    {/* Trauma Tier */}
                    <div className="bg-muted border border-border p-3 rounded-xl flex items-center gap-2 text-foreground">
                      <Shield className="w-4 h-4 text-muted-foreground shrink-0" />
                      <div>
                        <div className="text-xs font-semibold text-muted-foreground">
                          Trauma tier
                        </div>
                        <div className="text-xs font-semibold text-muted-foreground">
                          Level {hospital.traumaLevel} {hospital.traumaLevel === 1 ? 'tertiary' : 'secondary'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Liquid Oxygen and ER Readiness */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                    <span className="flex items-center gap-1 font-medium">
                      <Wind className={`w-3 h-3 ${hospital.oxygenAvailable ? 'text-ready' : 'text-critical'}`} />
                      {hospital.oxygenAvailable ? 'Oxygen available' : 'Oxygen refill needed'}
                    </span>
                    <span className="flex items-center gap-1 font-medium text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-ready" />
                      24x7 ER intake
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-1 flex items-center gap-2">
                  <a
                    href={`tel:${hospital.contactNumber}`}
                    className="flex-1 flex items-center justify-between px-3 py-2 bg-white hover:bg-muted text-foreground border border-border rounded-xl text-xs font-semibold transition-colors"
                  >
                    <span>Emergency hotline</span>
                    <Phone className="w-4 h-4 text-ready" />
                  </a>

                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${hospital.latitude},${hospital.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 bg-white hover:bg-muted text-muted-foreground border border-border rounded-xl flex items-center justify-center transition-colors hover:text-foreground"
                    title="Open in Maps"
                  >
                    <ArrowUpRight className="w-4 h-4 text-critical" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
