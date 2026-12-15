import React, { useState } from 'react';
import { useResqLink } from '../../context/ResqLinkContext';
import {
  Heart,
  ShieldCheck,
  Phone,
  AlertTriangle,
  Pill,
  Activity,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  FileCheck2,
} from 'lucide-react';

export const DigitalHealthCard: React.FC = () => {
  const { patientProfile, updatePatientProfile } = useResqLink();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(patientProfile);
  const [newAllergy, setNewAllergy] = useState('');
  const [newCondition, setNewCondition] = useState('');
  const [newMedication, setNewMedication] = useState('');

  const handleSave = () => {
    updatePatientProfile(editForm);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditForm(patientProfile);
    setIsEditing(false);
  };

  const addAllergy = () => {
    if (newAllergy.trim() && !editForm.allergies.includes(newAllergy.trim())) {
      setEditForm({
        ...editForm,
        allergies: [...editForm.allergies, newAllergy.trim()],
      });
      setNewAllergy('');
    }
  };

  const removeAllergy = (item: string) => {
    setEditForm({
      ...editForm,
      allergies: editForm.allergies.filter((a) => a !== item),
    });
  };

  const addCondition = () => {
    if (newCondition.trim() && !editForm.chronicConditions.includes(newCondition.trim())) {
      setEditForm({
        ...editForm,
        chronicConditions: [...editForm.chronicConditions, newCondition.trim()],
      });
      setNewCondition('');
    }
  };

  const removeCondition = (item: string) => {
    setEditForm({
      ...editForm,
      chronicConditions: editForm.chronicConditions.filter((c) => c !== item),
    });
  };

  const addMedication = () => {
    if (newMedication.trim() && !editForm.currentMedications.includes(newMedication.trim())) {
      setEditForm({
        ...editForm,
        currentMedications: [...editForm.currentMedications, newMedication.trim()],
      });
      setNewMedication('');
    }
  };

  const removeMedication = (item: string) => {
    setEditForm({
      ...editForm,
      currentMedications: editForm.currentMedications.filter((m) => m !== item),
    });
  };

  return (
    <div className="space-y-4">

      <div className="panel">
        <div className="panel-body p-4 sm:p-5 bg-card relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 shrink-0 rounded-xl bg-foreground flex flex-col items-center justify-center text-white font-semibold">
                <span className="text-xl leading-none">{patientProfile.bloodGroup.split(' ')[0] || '—'}</span>
                <span className="text-xs opacity-90">Blood</span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold text-foreground">{patientProfile.name}</h2>
                  {patientProfile.abhaId && <span className="px-2 py-1 rounded text-xs font-semibold bg-ready-soft border border-border text-ready flex items-center gap-1">
                    <FileCheck2 className="w-4 h-4 text-ready" /> ABHA linked
                  </span>}
                </div>
                <p className="text-xs text-muted-foreground">
                  ABHA ID: <span className="font-semibold text-foreground">{patientProfile.abhaId || 'Not linked'}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Age {patientProfile.age ?? 'unknown'} &bull; {patientProfile.gender ?? 'Gender not recorded'}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              {!isEditing ? (
                <button
                  onClick={() => {
                    setEditForm(patientProfile);
                    setIsEditing(true);
                  }}
                  className="flex items-center gap-2 px-3 py-2 bg-white hover:bg-muted text-foreground border border-border rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Edit3 className="w-4 h-4 text-critical" />
                  <span>Edit medical card</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCancel}
                    className="flex items-center gap-1 px-3 py-2 bg-white hover:bg-muted text-muted-foreground rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" /> Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="flex items-center gap-1 px-3 py-2 bg-ready hover:bg-foreground text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Check className="w-4 h-4" /> SAVE
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Asymmetric 2-Column Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left Bento: Critical Emergency Indicators */}
        <div className="space-y-4">
          {/* Blood & Organ Donation Card */}
          <div className="panel">
            <div className="panel-body p-4 space-y-3 bg-card">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="text-xs font-semibold text-critical flex items-center gap-2">
                  <Heart className="w-4 h-4 text-critical" /> Life-support telemetry
                </span>
                <span className="text-xs text-muted-foreground font-semibold">108 CAD match</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-muted border border-border p-3 rounded-xl">
                  <span className="text-xs text-muted-foreground font-semibold">Blood type</span>
                  <p className="text-lg font-semibold text-critical mt-1">{patientProfile.bloodGroup}</p>
                  <span className="text-xs text-muted-foreground font-sans">Compatible with O- / O+</span>
                </div>
                <div className="bg-muted border border-border p-3 rounded-xl">
                  <span className="text-xs text-muted-foreground font-semibold">Organ donor</span>
                  <p className="text-lg font-semibold text-ready mt-1">
                    {patientProfile.organDonor ? 'Registered' : 'No'}
                  </p>
                  <span className="text-xs text-muted-foreground font-sans">NOTTO registry · Demo</span>
                </div>
              </div>
            </div>
          </div>

          {/* Red Flag Allergies */}
          <div className="panel">
            <div className="panel-body p-4 space-y-3 bg-card">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="text-xs font-semibold text-attention flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-attention" /> Severe drug and food allergies
                </span>
                <span className="px-2 py-1 rounded text-xs font-semibold bg-critical text-white">
                  ER red flag
                </span>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {(isEditing ? editForm.allergies : patientProfile.allergies).map((allergy) => (
                  <span
                    key={allergy}
                    className="px-3 py-1 rounded-lg text-xs font-semibold bg-critical-soft border border-border text-critical flex items-center gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 text-critical" />
                    <span>{allergy}</span>
                    {isEditing && (
                      <button
                        onClick={() => removeAllergy(allergy)}
                        className="hover:text-foreground p-1 rounded-full hover:bg-muted cursor-pointer ml-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </span>
                ))}
              </div>

              {isEditing && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Add allergy (e.g. Sulfa, Peanuts)"
                    value={newAllergy}
                    onChange={(e) => setNewAllergy(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addAllergy()}
                    className="flex-1 bg-muted border border-border text-foreground text-xs px-3 py-2 rounded-lg focus-visible:outline-action focus:border-critical"
                  />
                  <button
                    onClick={addAllergy}
                    className="px-3 py-2 bg-critical hover:bg-foreground text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> ADD
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Chronic Conditions */}
          <div className="panel">
            <div className="panel-body p-4 space-y-3 bg-card">
              <div className="border-b border-border pb-2">
                <span className="text-xs font-semibold text-muted-foreground flex items-center gap-2">
                  <Activity className="w-4 h-4 text-muted-foreground" /> Chronic medical diagnoses
                </span>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {(isEditing ? editForm.chronicConditions : patientProfile.chronicConditions).map((cond) => (
                  <span
                    key={cond}
                    className="px-3 py-1 rounded-lg text-xs font-semibold bg-muted border border-border text-foreground flex items-center gap-2"
                  >
                    <Activity className="w-4 h-4 text-muted-foreground" />
                    <span>{cond}</span>
                    {isEditing && (
                      <button
                        onClick={() => removeCondition(cond)}
                        className="hover:text-foreground p-1 rounded-full hover:bg-muted cursor-pointer ml-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </span>
                ))}
              </div>

              {isEditing && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Add condition (e.g. Hypertension)"
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addCondition()}
                    className="flex-1 bg-muted border border-border text-foreground text-xs px-3 py-2 rounded-lg focus-visible:outline-action focus:border-border"
                  />
                  <button
                    onClick={addCondition}
                    className="px-3 py-2 bg-foreground hover:bg-slate-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> ADD
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Bento: Active Medications & ICE Emergency Contacts */}
        <div className="space-y-4">
          {/* Ongoing Medications */}
          <div className="panel">
            <div className="panel-body p-4 space-y-3 bg-card">
              <div className="border-b border-border pb-2">
                <span className="text-xs font-semibold text-ready flex items-center gap-2">
                  <Pill className="w-4 h-4 text-ready" /> Current medications and dosage
                </span>
              </div>

              <div className="space-y-2 pt-1">
                {(isEditing ? editForm.currentMedications : patientProfile.currentMedications).map((med) => (
                  <div
                    key={med}
                    className="flex items-center justify-between bg-muted border border-border px-3 py-2 rounded-xl text-xs font-semibold text-foreground"
                  >
                    <div className="flex items-center gap-2">
                      <Pill className="w-4 h-4 text-ready" />
                      <span>{med}</span>
                    </div>
                    {isEditing && (
                      <button
                        onClick={() => removeMedication(med)}
                        className="text-muted-foreground hover:text-critical cursor-pointer p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {isEditing && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Add medication (e.g. Amlodipine 5mg OD)"
                    value={newMedication}
                    onChange={(e) => setNewMedication(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addMedication()}
                    className="flex-1 bg-muted border border-border text-foreground text-xs px-3 py-2 rounded-lg focus-visible:outline-action focus:border-ready"
                  />
                  <button
                    onClick={addMedication}
                    className="px-3 py-2 bg-ready hover:bg-foreground text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> ADD
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* ICE Emergency Contacts with Quick Action */}
          <div className="panel">
            <div className="panel-body p-4 space-y-3 bg-card">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="text-xs font-semibold text-muted-foreground flex items-center gap-2">
                  <Phone className="w-4 h-4 text-muted-foreground" /> In case of emergency (ICE) contacts
                </span>
                <span className="text-xs font-semibold text-ready bg-ready-soft px-2 py-1 rounded border border-border">
                  SMS linked
                </span>
              </div>

              <div className="space-y-2">
                {patientProfile.emergencyContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="bg-muted border border-border p-3 rounded-xl flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground text-xs">{contact.name}</span>
                        <span className="text-xs text-muted-foreground">({contact.relation})</span>
                      </div>
                      <p className="text-xs font-semibold text-muted-foreground mt-1">{contact.phone}</p>
                    </div>
                    <a
                      href={`tel:${contact.phone}`}
                      className="flex items-center gap-2 px-3 py-1 bg-muted hover:bg-slate-200 text-muted-foreground border border-border rounded-lg text-xs font-semibold transition-colors"
                    >
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <span>Call ICE</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* DPDP Privacy Guarantee Box */}
          <div className="p-4 rounded-xl bg-ready-soft border border-border flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-ready mt-1 shrink-0" />
            <div>
              <h4 className="text-xs font-semibold text-ready">Demo health record</h4>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed font-sans">
                Health data is sealed and decrypted exclusively for allocated paramedic crew and ER trauma physician upon verified SOS trigger.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
