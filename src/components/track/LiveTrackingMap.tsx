import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Crosshair, MapPin, Radio, RefreshCw } from 'lucide-react';
import {
  DataFreshness,
  LiveTrainStatusResponse,
  RouteStationStop,
} from '../../../shared/railwayTypes';

interface LiveTrackingMapProps {
  liveStatus: LiveTrainStatusResponse;
  simpleMode?: boolean;
}

function freshnessBadgeStyle(freshness: DataFreshness): string {
  if (freshness === 'LIVE') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  if (freshness === 'RECENT') return 'bg-sky-50 text-sky-900 border-sky-200';
  return 'bg-amber-50 text-amber-900 border-amber-300';
}

function stopDotColor(visual: RouteStationStop['stateVisual'], isNext: boolean): string {
  if (visual === 'disrupted') return '#DC2626';
  if (visual === 'current') return '#E97845';
  if (visual === 'passed') return '#059669';
  return isNext ? '#152A3A' : '#64748B';
}

export const LiveTrackingMap: React.FC<LiveTrackingMapProps> = ({
  liveStatus,
  simpleMode = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const boundsRef = useRef<L.LatLngBounds | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [20.5937, 78.9629],
      zoom: 5,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const boundsPoints: [number, number][] = [];

    const validStops = liveStatus.timeline.filter(
      (s): s is RouteStationStop & { lat: number; lon: number } =>
        typeof s.lat === 'number' && typeof s.lon === 'number'
    );

    const currentStopIdx = validStops.findIndex((s) => s.stateVisual === 'current');
    const nextCode = liveStatus.nextStation?.code;

    // Draw passed vs upcoming route polylines
    if (validStops.length >= 2) {
      if (liveStatus.runningStatus === 'CANCELLED' || liveStatus.runningStatus === 'DIVERTED') {
        L.polyline(
          validStops.map((s) => [s.lat, s.lon] as [number, number]),
          { color: '#DC2626', weight: 4, dashArray: '6 8', opacity: 0.85 }
        ).addTo(group);
      } else if (currentStopIdx >= 0) {
        const passedPoints = validStops
          .slice(0, currentStopIdx + 1)
          .map((s) => [s.lat, s.lon] as [number, number]);
        if (liveStatus.position && currentStopIdx < validStops.length - 1) {
          passedPoints.push([liveStatus.position.lat, liveStatus.position.lon]);
        }
        if (passedPoints.length >= 2) {
          L.polyline(passedPoints, {
            color: '#152A3A',
            weight: 4.5,
            opacity: 0.95,
          }).addTo(group);
        }

        const upcomingPoints: [number, number][] = [];
        if (liveStatus.position) {
          upcomingPoints.push([liveStatus.position.lat, liveStatus.position.lon]);
        } else {
          upcomingPoints.push([validStops[currentStopIdx].lat, validStops[currentStopIdx].lon]);
        }
        for (let i = currentStopIdx + 1; i < validStops.length; i++) {
          upcomingPoints.push([validStops[i].lat, validStops[i].lon]);
        }
        if (upcomingPoints.length >= 2) {
          L.polyline(upcomingPoints, {
            color: '#E97845',
            weight: 3.5,
            dashArray: '8 8',
            opacity: 0.9,
          }).addTo(group);
        }
      } else {
        L.polyline(
          validStops.map((s) => [s.lat, s.lon] as [number, number]),
          { color: '#64748B', weight: 3.5, dashArray: '6 6', opacity: 0.85 }
        ).addTo(group);
      }
    } else if (liveStatus.routeCoordinates.length >= 2) {
      L.polyline(liveStatus.routeCoordinates, {
        color: '#152A3A',
        weight: 4,
      }).addTo(group);
    }

    // Station Markers
    for (const stop of validStops) {
      boundsPoints.push([stop.lat, stop.lon]);
      const isNext = Boolean(nextCode && stop.stationCode === nextCode);
      const color = stopDotColor(stop.stateVisual, isNext);

      const marker = L.circleMarker([stop.lat, stop.lon], {
        radius: stop.stateVisual === 'current' || isNext ? 8 : 6,
        color: '#FFFFFF',
        weight: 2.5,
        fillColor: color,
        fillOpacity: 1,
      }).addTo(group);

      const timingLine =
        stop.actualDeparture || stop.actualArrival
          ? `Actual: ${stop.actualArrival ?? stop.actualDeparture}`
          : `Sched: ${stop.scheduledArrival ?? stop.scheduledDeparture ?? '—'}`;
      marker.bindPopup(
        `<div style="font-family:Inter,sans-serif;font-size:12px;line-height:1.4">
          <strong>${stop.stationName} (${stop.stationCode})</strong><br/>
          ${isNext ? '<span style="color:#E97845;font-weight:700">Next Station</span><br/>' : ''}
          ${timingLine}${stop.platform ? ` · Platform ${stop.platform}` : ''}
        </div>`
      );
    }

    // Train Position Marker (only rendered when reliably reported or schedule-derived)
    if (liveStatus.position) {
      const pos: [number, number] = [liveStatus.position.lat, liveStatus.position.lon];
      boundsPoints.push(pos);

      const isObserved = liveStatus.position.source === 'OBSERVED_GPS';
      const trainIcon = L.divIcon({
        className: 'safar-train-map-icon',
        html: `<div style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9999px;background:#152A3A;border:3px solid #E97845;color:#FFFFFF;font-weight:800;font-size:11px;box-shadow:0 6px 16px rgba(21,42,58,0.35);">
          ${isObserved ? 'GPS' : 'TRN'}
        </div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const trainMarker = L.marker(pos, { icon: trainIcon, zIndexOffset: 500 }).addTo(group);
      trainMarker.bindPopup(
        `<div style="font-family:Inter,sans-serif;font-size:12px;line-height:1.4">
          <strong>#${liveStatus.trainNumber} ${liveStatus.trainName}</strong><br/>
          <span>${liveStatus.position.label}</span><br/>
          <span>Status: <strong>${liveStatus.runningStatus}</strong></span>
        </div>`
      );
    }

    if (boundsPoints.length >= 2) {
      const bounds = L.latLngBounds(boundsPoints);
      boundsRef.current = bounds;
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 10 });
    } else if (boundsPoints.length === 1) {
      boundsRef.current = L.latLngBounds([boundsPoints[0], boundsPoints[0]]);
      map.setView(boundsPoints[0], 9);
    } else {
      boundsRef.current = null;
      map.setView([20.5937, 78.9629], 5);
    }

    window.setTimeout(() => map.invalidateSize(), 120);
  }, [liveStatus]);

  const handleRecenter = () => {
    const map = mapRef.current;
    if (!map) return;
    if (liveStatus.position) {
      map.setView([liveStatus.position.lat, liveStatus.position.lon], 8, { animate: true });
      return;
    }
    if (boundsRef.current) {
      map.fitBounds(boundsRef.current, { padding: [36, 36], maxZoom: 10 });
    }
  };

  const formattedUpdated = liveStatus.lastUpdatedIso
    ? new Date(liveStatus.lastUpdatedIso).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Unavailable';

  return (
    <section
      aria-label="Live railway tracking map"
      className="rounded-3xl border border-safar-border bg-white p-4 sm:p-5 shadow-card safar-card space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${freshnessBadgeStyle(
              liveStatus.freshness
            )}`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>{liveStatus.freshness}</span>
          </span>

          <span className="text-xs font-medium text-safar-muted">
            Updated: <strong className="text-safar-navy">{formattedUpdated}</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={handleRecenter}
          data-testid="map-recenter-btn"
          className="inline-flex items-center gap-1.5 rounded-xl border border-safar-border bg-safar-cream px-3 py-1.5 text-xs font-semibold text-safar-navy hover:border-safar-terracotta transition safar-touch"
        >
          <Crosshair className="w-3.5 h-3.5 text-safar-terracotta" />
          <span>Recenter</span>
        </button>
      </div>

      {/* Map Canvas */}
      <div className="relative rounded-2xl overflow-hidden border border-safar-border bg-safar-surface">
        <div
          ref={mapContainerRef}
          data-testid="leaflet-map-container"
          className="h-[320px] sm:h-[420px] w-full z-10"
        />

        {!liveStatus.position && (
          <div className="absolute bottom-3 left-3 right-3 z-[400] rounded-xl border border-safar-border bg-white/95 backdrop-blur-sm px-3.5 py-2.5 text-xs text-safar-navy shadow-card flex items-center gap-2">
            <MapPin className="w-4 h-4 text-safar-terracotta shrink-0" />
            <span>
              Live GPS coordinates unavailable for this status ({liveStatus.runningStatus}). Showing
              scheduled route stations only.
            </span>
          </div>
        )}
      </div>

      {/* Honest Position & Legend Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-safar-muted pt-1">
        <span className="inline-flex items-center gap-1.5 font-medium text-safar-ink">
          <RefreshCw className="w-3.5 h-3.5 text-safar-terracotta shrink-0" />
          <span>
            {liveStatus.position
              ? liveStatus.position.label
              : 'No observed train marker rendered'}
          </span>
        </span>

        {!simpleMode && (
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              Passed
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-safar-terracotta" />
              Current
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
              Upcoming
            </span>
          </div>
        )}
      </div>
    </section>
  );
};
