import React, { useState } from 'react';
import { AuditLogEntry } from '../../types';
import { formatISTTime12h } from '../../utils/timeFormat';
import {
  FileText,
  Search,
  Download,
  Hash,
  Clock,
  Filter,
} from 'lucide-react';

interface AuditLogViewerProps {
  logs: AuditLogEntry[];
}

export const AuditLogViewer: React.FC<AuditLogViewerProps> = ({ logs }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedActor, setSelectedActor] = useState<string>('ALL');

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.alertId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.event.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.cryptographicHash.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesActor = selectedActor === 'ALL' || log.actor === selectedActor;
    return matchesSearch && matchesActor;
  });

  const exportAsJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `resqlink_audit_logs_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="panel">
      <div className="panel-body p-4 sm:p-5 space-y-3 bg-card">
        {/* Header & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 shrink-0 rounded-lg bg-muted border border-border text-muted-foreground flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base">Audit log</h3>
              <p className="text-sm text-muted-foreground">Dispatch events and their SHA-256 hashes</p>
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
            {/* Search Box */}
            <div className="relative w-full sm:w-auto">
              <Search className="w-4 h-4 text-muted-foreground absolute start-2 top-2" />
              <input
                type="text"
                placeholder="Search ID, event or hash"
                aria-label="Search audit log"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-muted border border-border rounded-lg ps-8 pe-2 py-2 text-xs text-foreground placeholder-slate-500 focus-visible:outline-action focus:border-border w-full sm:w-48"
              />
            </div>

            {/* Actor Filter */}
            <select
              aria-label="Filter by actor"
              value={selectedActor}
              onChange={(e) => setSelectedActor(e.target.value)}
              className="bg-muted border border-border text-muted-foreground rounded-lg px-2 py-2 text-xs focus-visible:outline-action cursor-pointer"
            >
              <option value="ALL">All actors</option>
              <option value="CITIZEN">Citizen</option>
              <option value="GEOLOCATION_ENGINE">Geo engine</option>
              <option value="AI_DISPATCH_ENGINE">AI dispatch</option>
              <option value="TWILIO_GATEWAY">Twilio SMS</option>
              <option value="DISPATCHER_CAD">Dispatcher CAD</option>
            </select>

            {/* Export Button */}
            <button
              onClick={exportAsJSON}
              className="px-3 py-2 bg-white hover:bg-muted text-foreground rounded-lg text-xs font-semibold border border-border flex items-center gap-1 transition-colors cursor-pointer"
              title="Download JSON Audit Trail"
            >
              <Download className="w-4 h-4 text-muted-foreground" />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* Logs Table */}
        <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-xs">
              <Clock className="w-6 h-6 mx-auto mb-2 opacity-40 text-muted-foreground" />
              <p>No audit entries matching filter</p>
              <p className="text-xs mt-1 text-muted-foreground font-sans">
                Events appear here when a simulated request is recorded.
              </p>
            </div>
          ) : (
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="bg-muted border-b border-border text-muted-foreground text-xs sticky top-0 z-10">
                  <th className="p-2">Timestamp</th>
                  <th className="p-2">Alert ID</th>
                  <th className="p-2">Event</th>
                  <th className="p-2">Actor</th>
                  <th className="p-2">Payload summary</th>
                  <th className="p-2">SHA-256 proof</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-muted-foreground text-xs">
                {filteredLogs.map((entry) => (
                  <tr key={entry.id} className="hover:bg-muted">
                    <td className="p-2 text-muted-foreground whitespace-nowrap text-xs">
                      {formatISTTime12h(entry.timestamp)}
                    </td>
                    <td className="p-2 font-semibold text-foreground whitespace-nowrap text-xs">
                      {entry.alertId}
                    </td>
                    <td className="p-2 whitespace-nowrap">
                      <span className="px-2 py-1 rounded bg-muted text-muted-foreground font-semibold text-xs">
                        {entry.event}
                      </span>
                    </td>
                    <td className="p-2 text-muted-foreground whitespace-nowrap text-xs">
                      {entry.actor}
                    </td>
                    <td className="p-2 max-w-xs truncate text-muted-foreground text-xs">
                      {JSON.stringify(entry.details)}
                    </td>
                    <td className="p-2 text-ready text-xs whitespace-nowrap">
                      {entry.cryptographicHash.substring(0, 16)}...
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
