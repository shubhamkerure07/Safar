import fs from 'node:fs';
import path from 'node:path';

const STATIONS_URL =
  'https://raw.githubusercontent.com/datameet/railways/master/stations.json';
const SERVER_OUT = path.resolve(
  'C:/Users/Shubham/.gemini/antigravity/scratch/safar/server/data/indian-stations.json'
);
const PUBLIC_OUT = path.resolve(
  'C:/Users/Shubham/.gemini/antigravity/scratch/safar/public/data/indian-stations.json'
);

const ALIAS_AND_HINDI_MAP = {
  SBC: {
    name: 'KSR Bengaluru City Jn',
    city: 'Bengaluru',
    state: 'Karnataka',
    hi: 'केएसआर बेंगलुरु सिटी जंक्शन',
    aliases: ['Bangalore', 'Bangalore City', 'Bengaluru', 'Bengaluru City', 'KSR Bengaluru'],
    tier: 1,
  },
  YPR: {
    name: 'Yesvantpur Jn',
    city: 'Bengaluru',
    state: 'Karnataka',
    hi: 'यशवंतपुर जंक्शन',
    aliases: ['Bangalore Yesvantpur', 'Bengaluru Yeshwantpur'],
    tier: 1,
  },
  MYS: {
    name: 'Mysuru Junction',
    city: 'Mysuru',
    state: 'Karnataka',
    hi: 'मैसूरु जंक्शन',
    aliases: ['Mysore', 'Mysore Junction', 'Mysuru'],
    tier: 1,
  },
  MAQ: {
    name: 'Mangaluru Central',
    city: 'Mangaluru',
    state: 'Karnataka',
    hi: 'मंगलुरु सेंट्रल',
    aliases: ['Mangalore', 'Mangalore Central', 'Mangaluru'],
    tier: 1,
  },
  MAJN: {
    name: 'Mangaluru Junction',
    city: 'Mangaluru',
    state: 'Karnataka',
    hi: 'मंगलुरु जंक्शन',
    aliases: ['Mangalore Junction', 'Kankanadi'],
    tier: 2,
  },
  MAS: {
    name: 'MGR Chennai Central',
    city: 'Chennai',
    state: 'Tamil Nadu',
    hi: 'एमजीआर चेन्नई सेंट्रल',
    aliases: ['Madras', 'Madras Central', 'Chennai Central', 'Puratchi Thalaivar'],
    tier: 1,
  },
  MS: {
    name: 'Chennai Egmore',
    city: 'Chennai',
    state: 'Tamil Nadu',
    hi: 'चेन्नई एग्मोर',
    aliases: ['Madras Egmore', 'Egmore'],
    tier: 1,
  },
  NDLS: {
    name: 'New Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    hi: 'नई दिल्ली',
    aliases: ['Delhi', 'New Delhi', 'Nai Dilli'],
    tier: 1,
  },
  DLI: {
    name: 'Old Delhi Junction',
    city: 'Delhi',
    state: 'Delhi',
    hi: 'पुरानी दिल्ली जंक्शन',
    aliases: ['Delhi Junction', 'Old Delhi'],
    tier: 1,
  },
  NZM: {
    name: 'Hazrat Nizamuddin',
    city: 'New Delhi',
    state: 'Delhi',
    hi: 'हज़रत निज़ामुद्दीन',
    aliases: ['Nizamuddin', 'Delhi Nizamuddin'],
    tier: 1,
  },
  MMCT: {
    name: 'Mumbai Central',
    city: 'Mumbai',
    state: 'Maharashtra',
    hi: 'मुंबई सेंट्रल',
    aliases: ['Bombay Central', 'BCT', 'Mumbai Central'],
    tier: 1,
  },
  BCT: {
    name: 'Mumbai Central',
    city: 'Mumbai',
    state: 'Maharashtra',
    hi: 'मुंबई सेंट्रल',
    aliases: ['Bombay Central', 'MMCT'],
    tier: 1,
  },
  CSMT: {
    name: 'Mumbai CSMT',
    city: 'Mumbai',
    state: 'Maharashtra',
    hi: 'छत्रपति शिवाजी महाराज टर्मिनस मुंबई',
    aliases: ['Bombay VT', 'CSTM', 'Mumbai CST', 'Victoria Terminus'],
    tier: 1,
  },
  CSTM: {
    name: 'Mumbai CSMT',
    city: 'Mumbai',
    state: 'Maharashtra',
    hi: 'छत्रपति शिवाजी महाराज टर्मिनस मुंबई',
    aliases: ['CSMT', 'Bombay VT', 'Mumbai CST'],
    tier: 1,
  },
  LTT: {
    name: 'Lokmanya Tilak Terminus',
    city: 'Mumbai',
    state: 'Maharashtra',
    hi: 'लोकमान्य तिलक टर्मिनस',
    aliases: ['Kurla Terminus', 'Mumbai LTT'],
    tier: 1,
  },
  HWH: {
    name: 'Howrah Junction',
    city: 'Kolkata',
    state: 'West Bengal',
    hi: 'हावड़ा जंक्शन',
    aliases: ['Calcutta', 'Howrah', 'Kolkata Howrah'],
    tier: 1,
  },
  SDAH: {
    name: 'Sealdah',
    city: 'Kolkata',
    state: 'West Bengal',
    hi: 'सियालदह',
    aliases: ['Calcutta Sealdah', 'Kolkata Sealdah'],
    tier: 1,
  },
  KOAA: {
    name: 'Kolkata Chitpur',
    city: 'Kolkata',
    state: 'West Bengal',
    hi: 'कोलकाता टर्मिनल',
    aliases: ['Calcutta', 'Kolkata'],
    tier: 1,
  },
  SC: {
    name: 'Secunderabad Junction',
    city: 'Hyderabad',
    state: 'Telangana',
    hi: 'सिकंदराबाद जंक्शन',
    aliases: ['Hyderabad', 'Secunderabad'],
    tier: 1,
  },
  HYB: {
    name: 'Hyderabad Deccan',
    city: 'Hyderabad',
    state: 'Telangana',
    hi: 'हैदराबाद डेक्कन',
    aliases: ['Nampally', 'Hyderabad'],
    tier: 1,
  },
  ERS: {
    name: 'Ernakulam Junction',
    city: 'Kochi',
    state: 'Kerala',
    hi: 'एर्नाकुलम जंक्शन',
    aliases: ['Cochin', 'Kochi', 'Ernakulam South'],
    tier: 1,
  },
  TVC: {
    name: 'Thiruvananthapuram Central',
    city: 'Thiruvananthapuram',
    state: 'Kerala',
    hi: 'तिरुवनंतपुरम सेंट्रल',
    aliases: ['Trivandrum', 'Trivandrum Central'],
    tier: 1,
  },
  PUNE: {
    name: 'Pune Junction',
    city: 'Pune',
    state: 'Maharashtra',
    hi: 'पुणे जंक्शन',
    aliases: ['Poona', 'Pune'],
    tier: 1,
  },
  ADI: {
    name: 'Ahmedabad Junction',
    city: 'Ahmedabad',
    state: 'Gujarat',
    hi: 'अहमदाबाद जंक्शन',
    aliases: ['Kalupur', 'Amdavad'],
    tier: 1,
  },
  BRC: {
    name: 'Vadodara Junction',
    city: 'Vadodara',
    state: 'Gujarat',
    hi: 'वडोदरा जंक्शन',
    aliases: ['Baroda', 'Vadodara'],
    tier: 1,
  },
  JP: {
    name: 'Jaipur Junction',
    city: 'Jaipur',
    state: 'Rajasthan',
    hi: 'जयपुर जंक्शन',
    aliases: ['Pink City', 'Jaipur'],
    tier: 1,
  },
  LKO: {
    name: 'Lucknow Charbagh',
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    hi: 'लखनऊ चारबाग',
    aliases: ['Charbagh', 'Lucknow'],
    tier: 1,
  },
  CNB: {
    name: 'Kanpur Central',
    city: 'Kanpur',
    state: 'Uttar Pradesh',
    hi: 'कानपुर सेंट्रल',
    aliases: ['Cawnpore', 'Kanpur'],
    tier: 1,
  },
  BSB: {
    name: 'Varanasi Junction',
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    hi: 'वाराणसी जंक्शन',
    aliases: ['Benares', 'Banaras', 'Kashi'],
    tier: 1,
  },
  PRYJ: {
    name: 'Prayagraj Junction',
    city: 'Prayagraj',
    state: 'Uttar Pradesh',
    hi: 'प्रयागराज जंक्शन',
    aliases: ['Allahabad', 'ALD', 'Allahabad Junction'],
    tier: 1,
  },
  ALD: {
    name: 'Prayagraj Junction',
    city: 'Prayagraj',
    state: 'Uttar Pradesh',
    hi: 'प्रयागराज जंक्शन',
    aliases: ['Allahabad', 'PRYJ'],
    tier: 1,
  },
  PNBE: {
    name: 'Patna Junction',
    city: 'Patna',
    state: 'Bihar',
    hi: 'पटना जंक्शन',
    aliases: ['Patna'],
    tier: 1,
  },
  BPL: {
    name: 'Bhopal Junction',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    hi: 'भोपाल जंक्शन',
    aliases: ['Bhopal'],
    tier: 1,
  },
  NGP: {
    name: 'Nagpur Junction',
    city: 'Nagpur',
    state: 'Maharashtra',
    hi: 'नागपुर जंक्शन',
    aliases: ['Nagpur'],
    tier: 1,
  },
  VSKP: {
    name: 'Visakhapatnam Junction',
    city: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    hi: 'विशाखापत्तनम जंक्शन',
    aliases: ['Vizag', 'Waltair'],
    tier: 1,
  },
  BZA: {
    name: 'Vijayawada Junction',
    city: 'Vijayawada',
    state: 'Andhra Pradesh',
    hi: 'विजयवाड़ा जंक्शन',
    aliases: ['Bezawada', 'Vijayawada'],
    tier: 1,
  },
  BBS: {
    name: 'Bhubaneswar',
    city: 'Bhubaneswar',
    state: 'Odisha',
    hi: 'भुवनेश्वर',
    aliases: ['Bhubaneshwar'],
    tier: 1,
  },
  GHY: {
    name: 'Guwahati',
    city: 'Guwahati',
    state: 'Assam',
    hi: 'गुवाहाटी',
    aliases: ['Gauhati', 'Guwahati'],
    tier: 1,
  },
  CDG: {
    name: 'Chandigarh Junction',
    city: 'Chandigarh',
    state: 'Chandigarh',
    hi: 'चंडीगढ़ जंक्शन',
    aliases: ['Chandigarh'],
    tier: 1,
  },
  ASR: {
    name: 'Amritsar Junction',
    city: 'Amritsar',
    state: 'Punjab',
    hi: 'अमृतसर जंक्शन',
    aliases: ['Amritsar'],
    tier: 1,
  },
  JAT: {
    name: 'Jammu Tawi',
    city: 'Jammu',
    state: 'Jammu and Kashmir',
    hi: 'जम्मू तवी',
    aliases: ['Jammu'],
    tier: 1,
  },
  MAO: {
    name: 'Madgaon Junction',
    city: 'Madgaon (Goa)',
    state: 'Goa',
    hi: 'मडगांव जंक्शन',
    aliases: ['Margao', 'Goa', 'Madgaon'],
    tier: 1,
  },
  UBL: {
    name: 'Hubballi Junction',
    city: 'Hubballi',
    state: 'Karnataka',
    hi: 'हुबली जंक्शन',
    aliases: ['Hubli', 'SSS Hubballi'],
    tier: 1,
  },
  CBE: {
    name: 'Coimbatore Junction',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    hi: 'कोयंबटूर जंक्शन',
    aliases: ['Kovai', 'Coimbatore'],
    tier: 1,
  },
  MDU: {
    name: 'Madurai Junction',
    city: 'Madurai',
    state: 'Tamil Nadu',
    hi: 'मदुरै जंक्शन',
    aliases: ['Madurai'],
    tier: 1,
  },
  ASK: {
    name: 'Arsikere Junction',
    city: 'Arsikere',
    state: 'Karnataka',
    hi: 'अर्सिकेरे जंक्शन',
    aliases: ['Arasikere'],
    tier: 2,
  },
  TK: {
    name: 'Tumakuru',
    city: 'Tumakuru',
    state: 'Karnataka',
    hi: 'तुमकुरु',
    aliases: ['Tumkur'],
    tier: 2,
  },
  KOTA: {
    name: 'Kota Junction',
    city: 'Kota',
    state: 'Rajasthan',
    hi: 'कोटा जंक्शन',
    aliases: ['Kota'],
    tier: 2,
  },
  RTM: {
    name: 'Ratlam Junction',
    city: 'Ratlam',
    state: 'Madhya Pradesh',
    hi: 'रतलाम जंक्शन',
    aliases: ['Ratlam'],
    tier: 2,
  },
  ST: {
    name: 'Surat',
    city: 'Surat',
    state: 'Gujarat',
    hi: 'सूरत',
    aliases: ['Surat'],
    tier: 1,
  },
  RN: {
    name: 'Ratnagiri',
    city: 'Ratnagiri',
    state: 'Maharashtra',
    hi: 'रत्नागिरी',
    aliases: ['Ratnagiri'],
    tier: 2,
  },
  KPD: {
    name: 'Katpadi Junction',
    city: 'Vellore',
    state: 'Tamil Nadu',
    hi: 'काटपाडी जंक्शन',
    aliases: ['Vellore', 'Katpadi'],
    tier: 2,
  },
  MDY: {
    name: 'Mandya',
    city: 'Mandya',
    state: 'Karnataka',
    hi: 'मंड्या',
    aliases: ['Mandya'],
    tier: 2,
  },
};

function deriveCity(name, address) {
  const cleanName = (name || '')
    .replace(/\b(Junction|Jn\.?|Central|Terminal|Terminus|City|Cantt\.?|Town|Halt|Road|Rd)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleanName) return cleanName;
  if (address) {
    const firstPart = address.split(',')[0]?.trim();
    if (firstPart) return firstPart;
  }
  return name || '';
}

function cleanState(rawState) {
  if (!rawState) return '';
  return String(rawState).replace(/\s+/g, ' ').trim();
}

async function main() {
  console.log('Fetching DataMeet Indian Railways stations.json...');
  const res = await fetch(STATIONS_URL);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${STATIONS_URL}`);
  }
  const geojson = await res.json();
  const features = Array.isArray(geojson.features) ? geojson.features : [];
  console.log(`Raw features received: ${features.length}`);

  const byCode = new Map();

  for (const feat of features) {
    const props = feat?.properties ?? {};
    const rawCode = String(props.code || '').trim().toUpperCase();
    if (!rawCode) continue;

    // Normalize legacy BCT/CSTM/ALD codes when appropriate, while retaining canonical searchability
    const coords = Array.isArray(feat?.geometry?.coordinates)
      ? feat.geometry.coordinates
      : null;
    const lon = coords && typeof coords[0] === 'number' ? Number(coords[0].toFixed(5)) : null;
    const lat = coords && typeof coords[1] === 'number' ? Number(coords[1].toFixed(5)) : null;

    const override = ALIAS_AND_HINDI_MAP[rawCode];
    const name = override?.name || String(props.name || rawCode).trim();
    const state = override?.state || cleanState(props.state);
    const city = override?.city || deriveCity(name, props.address);
    const zone = String(props.zone || '').trim().toUpperCase();
    const isJunction = /\b(Jn|Junction|Central|Terminus|Terminal|Cantt)\b/i.test(name);
    const tier = override?.tier ?? (isJunction ? 2 : 3);

    const existing = byCode.get(rawCode);
    if (!existing) {
      byCode.set(rawCode, {
        code: rawCode,
        name,
        city,
        state,
        zone,
        lat,
        lon,
        ...(override?.hi ? { hi: override.hi } : {}),
        ...(override?.aliases ? { aliases: override.aliases } : {}),
        tier,
      });
    } else if (lat !== null && existing.lat === null) {
      existing.lat = lat;
      existing.lon = lon;
    }
  }

  // Ensure canonical modern codes like MMCT, CSMT, PRYJ exist even if DataMeet uses legacy codes (BCT, CSTM, ALD)
  const legacyPairs = [
    ['MMCT', 'BCT'],
    ['CSMT', 'CSTM'],
    ['PRYJ', 'ALD'],
  ];
  for (const [modernCode, legacyCode] of legacyPairs) {
    if (!byCode.has(modernCode) && byCode.has(legacyCode)) {
      const base = byCode.get(legacyCode);
      const override = ALIAS_AND_HINDI_MAP[modernCode];
      byCode.set(modernCode, {
        ...base,
        code: modernCode,
        name: override?.name || base.name,
        city: override?.city || base.city,
        state: override?.state || base.state,
        hi: override?.hi || base.hi,
        aliases: Array.from(new Set([...(override?.aliases || []), legacyCode])),
        tier: 1,
      });
    }
  }

  // Deduplicate if modern & legacy share exact city+name? Keep both searchable if legacy code is distinct, or keep canonical and add legacy code as alias
  for (const [modernCode, legacyCode] of legacyPairs) {
    if (byCode.has(modernCode) && byCode.has(legacyCode)) {
      const modern = byCode.get(modernCode);
      modern.aliases = Array.from(new Set([...(modern.aliases || []), legacyCode]));
      byCode.delete(legacyCode);
    }
  }

  const stations = Array.from(byCode.values()).sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    return a.name.localeCompare(b.name);
  });

  const payload = JSON.stringify(stations);
  fs.mkdirSync(path.dirname(SERVER_OUT), { recursive: true });
  fs.mkdirSync(path.dirname(PUBLIC_OUT), { recursive: true });
  fs.writeFileSync(SERVER_OUT, payload, 'utf8');
  fs.writeFileSync(PUBLIC_OUT, payload, 'utf8');

  const sizeKb = (Buffer.byteLength(payload, 'utf8') / 1024).toFixed(1);
  console.log(`Wrote ${stations.length} deduplicated stations (${sizeKb} KB) to:`);
  console.log(`  - ${SERVER_OUT}`);
  console.log(`  - ${PUBLIC_OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
