import { RailwayDataProvider } from '../../shared/railwayTypes.js';
import { DemoRailwayProvider } from './demoProvider.js';
import { RailKitProvider } from './railKitProvider.js';
import { RailRadarProvider } from './railRadarProvider.js';

const demoProvider = new DemoRailwayProvider();

/**
 * Resolves the active RailwayDataProvider strictly from server environment variables.
 * Never exposes API keys to the client; defaults safely to clearly labelled Demo Mode.
 */
export function getRailwayProvider(): RailwayDataProvider {
  const preferred = (process.env.RAILWAY_PROVIDER || '').trim().toLowerCase();
  const railRadarKey = (process.env.RAILRADAR_API_KEY || '').trim();
  const railKitKey = (process.env.RAILKIT_API_KEY || '').trim();

  if (preferred === 'railradar' && railRadarKey) {
    return new RailRadarProvider(railRadarKey);
  }
  if (preferred === 'railkit' && railKitKey) {
    return new RailKitProvider(railKitKey);
  }
  if (!preferred) {
    if (railRadarKey) return new RailRadarProvider(railRadarKey);
    if (railKitKey) return new RailKitProvider(railKitKey);
  }

  return demoProvider;
}
