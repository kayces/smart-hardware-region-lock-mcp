#!/usr/bin/env node
/**
 * smart-hardware-region-lock-mcp — Zero-dependency Node.js Model Context Protocol (MCP) stdio server
 *
 * Supports both newline-delimited JSON-RPC 2.0 (MCP 2024-11-05 / 2025-03-26 / 2025-06-18)
 * and Content-Length framed JSON-RPC messages over stdin/stdout so it runs out of the box
 * in Claude Desktop, Claude Code, Cursor, Windsurf, Cline, and Glama MCP Inspector via:
 *   npx -y github:kayces/smart-hardware-region-lock-mcp
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const SERVER_INFO = {
  name: 'smart-hardware-region-lock-mcp',
  version: '1.0.0',
};

const HARDWARE_DB_PATH = path.join(__dirname, 'data', 'hardware-region-locks-159.json');
const PARTS_DB_PATH = path.join(__dirname, 'data', 'parts-compatibility-49.json');

let HARDWARE_DB = [];
let PARTS_DB = [];
try {
  HARDWARE_DB = JSON.parse(fs.readFileSync(HARDWARE_DB_PATH, 'utf8'));
} catch (_err) {
  HARDWARE_DB = [];
}
try {
  PARTS_DB = JSON.parse(fs.readFileSync(PARTS_DB_PATH, 'utf8'));
} catch (_err) {
  PARTS_DB = [];
}

const TOOLS = [
  {
    name: 'check_hardware_region_lock',
    description:
      'Audit 159 Chinese-domestic vs. Global smart hardware SKUs across 13 categories (Roborock, Dreame, Bambu Lab, DJI, EcoFlow, Eufy, Reolink, Mammotion, Aqara, Nuki, VIOFO, SHINING 3D EINSTAR, TerraMaster) for +86 SMS/IP cloud geofences, 220V-to-120V/100V dock burnout risks, 6-month reliability watch-outs, and US/EU risk-adjusted landed-cost math. Every result includes canonical teardown and interactive calculator URLs.',
    annotations: {
      title: 'Audit 159-Model Smart Hardware Region Locks & 220V/110V Grid Risks',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description:
            'Model name, Chinese domestic SKU, brand, or category (e.g. "Roborock Saros 10", "G30", "Bambu Lab H2D", "Dreame X50", "DJI", "Smart Locks", "3D Scanners").',
        },
        lock_level: {
          type: 'string',
          enum: ['ALL', 'RED', 'YELLOW', 'GREEN'],
          description:
            'Optional traffic-light filter: RED (hard +86/IP/220V block), YELLOW (LAN-only workaround or regional warranty split), GREEN (unlocked global/multi-voltage hardware).',
        },
        target_grid: {
          type: 'string',
          enum: ['US_120V', 'EU_230V', 'JP_100V', 'AU_230V'],
          description:
            'Optional destination AC grid to evaluate 220V-only heated dock or PSU compatibility (defaults to US_120V).',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 25,
          description: 'Maximum matching models to return (default 5).',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'find_compatible_parts_bom',
    description:
      'Query 49 verified cross-generational spare-part, smart-lock Euro cylinder, balcony-solar XT60i cable, 3D hotend, and 4K dashcam hardwire BOM packs. Flags physically incompatible wrong-part buyer traps and returns canonical model review and interactive fitment checker URLs.',
    annotations: {
      title: 'Find Cross-Generational Compatible Spare Parts & Accessory BOMs',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description:
            'Hardware model name/ID, brand, or part keyword (e.g. "Roborock Saros 10", "Qrevo Curv", "Dreame X50", "Bambu", "dust bag", "XT60i", "mop").',
        },
        part_type: {
          type: 'string',
          description:
            'Optional part category filter (e.g. "dust-bag", "main-brush", "mop-pad", "solution", "hotend", "build-plate", "pool-filter", "mower-blade", "power-cable", "camera-drone", "security-storage").',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 20,
          description: 'Maximum matching spare-part packs to return (default 5).',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'check_appliance_electrical_sizing',
    description:
      'Run deterministic residential electrical, backup-power, 12V off-grid, and structural wind/snow/clearance quick-sizing checks across 6 code-referenced engineering scenarios: (1) ev_panel_load (NEC 220.82/625.42 EVEMS & 50A GFCI/NEMA 14-50), (2) hvac_lra_generator (2-5 Ton AC LRA soft-start & NG/LPG derating), (3) cn_220v_stepup_transformer (220V appliance on 120V/100V breaker), (4) diesel_heater_12v_awg (14.5A glow-plug E-01 & 10-16 AWG drop), (5) pergola_wind_snow_load (ASCE 7 post uplift, 4-in slab vs Sonotube piers & IRC R105.2 permit), and (6) au_battery_clearance (AS/NZS 5139 6mm Villaboard cut-sheet & bollards).',
    annotations: {
      title: 'Check Residential Electrical, Backup Power & Wind/Snow Engineering Sizing',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        scenario: {
          type: 'string',
          enum: [
            'ev_panel_load',
            'hvac_lra_generator',
            'cn_220v_stepup_transformer',
            'diesel_heater_12v_awg',
            'pergola_wind_snow_load',
            'au_battery_clearance',
          ],
          description: 'Engineering sizing calculator scenario to execute.',
        },
        panel_amps: {
          type: 'number',
          description: '[ev_panel_load] Main residential service panel rating in Amps (e.g. 100, 125, 150, 200).',
        },
        existing_load_amps: {
          type: 'number',
          description: '[ev_panel_load] Existing calculated NEC 220.82 dwelling demand load in Amps before EVSE (default 68).',
        },
        ev_amps: {
          type: 'number',
          description: '[ev_panel_load] Desired continuous EV charger output in Amps (e.g. 32, 40, 48; default 40).',
        },
        mounting: {
          type: 'string',
          enum: ['hardwired', 'nema_14_50'],
          description: '[ev_panel_load] Hardwired wall unit vs. plug-in NEMA 14-50 receptacle.',
        },
        ac_tons: {
          type: 'number',
          description: '[hvac_lra_generator] Central AC or heat pump cooling capacity in Tons (2 to 5; default 3.5).',
        },
        lra_amps: {
          type: 'number',
          description: '[hvac_lra_generator] Optional outdoor condenser nameplate Locked Rotor Amps (LRA).',
        },
        generator_running_watts: {
          type: 'number',
          description: '[hvac_lra_generator] Gasoline rated running watts of portable generator or 240V inverter (default 9500).',
        },
        fuel_type: {
          type: 'string',
          enum: ['gasoline', 'propane', 'natural_gas'],
          description: '[hvac_lra_generator] Active generator fuel source for BTU derating (default natural_gas).',
        },
        peak_watts: {
          type: 'number',
          description: '[cn_220v_stepup_transformer] Peak wattage of 220V-only imported dock or appliance (e.g. 1200).',
        },
        local_grid_v: {
          type: 'number',
          description: '[cn_220v_stepup_transformer] Destination wall voltage (120 for US/CA, 100 for Japan; default 120).',
        },
        circuit_amps: {
          type: 'number',
          description: '[cn_220v_stepup_transformer] Branch circuit breaker rating in Amps (15 or 20; default 15).',
        },
        glow_plug_amps: {
          type: 'number',
          description: '[diesel_heater_12v_awg] 12V diesel heater ignition glow-plug draw in Amps (default 14.5).',
        },
        dc_port_amps: {
          type: 'number',
          description: '[diesel_heater_12v_awg] Power station 12V DC port limit in Amps (10 for cigarette port, 30 for XT60/Anderson; default 10).',
        },
        wire_awg: {
          type: 'integer',
          enum: [10, 12, 14, 16],
          description: '[diesel_heater_12v_awg] Copper wire gauge AWG between power source and heater ECU (default 16).',
        },
        one_way_feet: {
          type: 'number',
          description: '[diesel_heater_12v_awg] One-way cable distance in feet (default 10).',
        },
        width_ft: {
          type: 'number',
          description: '[pergola_wind_snow_load] Pergola width in feet (default 12).',
        },
        length_ft: {
          type: 'number',
          description: '[pergola_wind_snow_load] Pergola length in feet (default 16).',
        },
        posts: {
          type: 'integer',
          description: '[pergola_wind_snow_load] Support post count (4 or 6; default 4).',
        },
        design_wind_mph: {
          type: 'number',
          description: '[pergola_wind_snow_load] ASCE 7 design gust wind speed in mph (default 115).',
        },
        design_snow_psf: {
          type: 'number',
          description: '[pergola_wind_snow_load] Ground/roof snow load in psf (default 25).',
        },
        frost_depth_in: {
          type: 'number',
          description: '[pergola_wind_snow_load] Local frost-line depth in inches (default 36).',
        },
        attached_ledger: {
          type: 'boolean',
          description: '[pergola_wind_snow_load] True if bolted to house wall ledger; false if freestanding detached.',
        },
        battery_width_mm: {
          type: 'number',
          description: '[au_battery_clearance] Home battery width in mm (e.g. 434 for Powerwall 3; default 434).',
        },
        battery_height_mm: {
          type: 'number',
          description: '[au_battery_clearance] Home battery height in mm (e.g. 1150 for Powerwall 3; default 1150).',
        },
        battery_depth_mm: {
          type: 'number',
          description: '[au_battery_clearance] Mounted chassis depth in mm (e.g. 193 for Powerwall 3; default 193).',
        },
        habitable_wall: {
          type: 'boolean',
          description: '[au_battery_clearance] True if mounting on a combustible/plasterboard wall backing a habitable room.',
        },
        distance_to_window_h_mm: {
          type: 'number',
          description: '[au_battery_clearance] Horizontal clearance to nearest habitable window/door/vent in mm (default 450).',
        },
        garage_aisle_width_mm: {
          type: 'number',
          description: '[au_battery_clearance] Unobstructed garage walkway width before mounting battery in mm (default 1150).',
        },
      },
      required: ['scenario'],
    },
  },
];

function toolCheckHardwareRegionLock(args) {
  const rawQ = String(args.query || '').trim().toLowerCase();
  const levelFilter = String(args.lock_level || 'ALL').toUpperCase();
  const targetGrid = String(args.target_grid || 'US_120V').toUpperCase();
  const limit = Math.min(25, Math.max(1, parseInt(args.limit, 10) || 5));

  const tokens = rawQ.split(/\s+/).filter(Boolean);
  const scored = [];

  for (const row of HARDWARE_DB) {
    if (levelFilter !== 'ALL' && row.lock_level !== levelFilter) continue;
    const hay = [
      row.id,
      row.brand,
      row.global_name,
      row.cn_name,
      row.category,
      row.lock_type,
    ]
      .join(' ')
      .toLowerCase();

    let score = 0;
    if (!rawQ || rawQ === 'all' || rawQ === '*') {
      score = 1;
    } else {
      if (hay.includes(rawQ)) score += 12;
      for (const tok of tokens) {
        if (row.global_name.toLowerCase().includes(tok) || row.cn_name.toLowerCase().includes(tok)) {
          score += 5;
        } else if (row.brand.toLowerCase() === tok) {
          score += 4;
        } else if (hay.includes(tok)) {
          score += 2;
        }
      }
    }
    if (score > 0) scored.push({ score, row });
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, limit).map(x => x.row);

  if (!top.length) {
    return [
      `No exact match found for "${args.query}" across the 159 audited models (lock_level=${levelFilter}).`,
      'Try querying by brand or category (e.g. "Roborock", "Dreame", "Bambu Lab", "DJI", "EcoFlow", "Aqara", "Nuki", "VIOFO", "EINSTAR", "TerraMaster", "Smart Locks", "3D Scanners").',
      '- Interactive Landed-Cost & Voltage Calculator (Canonical): https://cnvsglobal.com/',
      '- Full 159-Model Region-Lock Report & Open CSV (Canonical): https://cnvsglobal.com/report/china-vs-global-hardware-region-lock-index/',
    ].join('\n');
  }

  const isLowVoltGrid = targetGrid === 'US_120V' || targetGrid === 'JP_100V';
  const lines = [
    `### Smart Hardware Region-Lock & Grid Audit (${top.length} of ${scored.length} matches from 159-model index · Target Grid: ${targetGrid})`,
    '',
  ];

  for (const m of top) {
    const netLabel =
      m.us_net_vs_local_usd < 0
        ? `NET LOSS $${Math.abs(m.us_net_vs_local_usd)} vs. buying local warranty SKU`
        : `Est. $${m.us_net_vs_local_usd} net margin after freight/tariffs/risk`;
    const gridVerdict = m.cn_220v_grid_lock
      ? isLowVoltGrid
        ? `DANGER on ${targetGrid}: CN SKU is 220V-only (requires heavy continuous step-up transformer; 15A breaker/pump burnout risk)`
        : `220V-only CN PSU matches ${targetGrid} nominal voltage (plug adapter + CE/RCM warranty caveat still applies)`
      : `Multi-voltage / DC-compatible on ${targetGrid}`;

    lines.push(
      `#### ${m.global_name} (CN Domestic SKU: ${m.cn_name}) — [${m.lock_level}: ${m.lock_type}]`,
      `- **Category / Brand:** ${m.category} · ${m.brand}`,
      `- **Software Geofence (+86 SMS / Cloud IP):** ${m.software_geofence ? 'YES (Hard app/account region block outside Mainland China)' : 'NO'}`,
      `- **AC Grid Assessment (${targetGrid}):** ${gridVerdict} (CN: \`${m.voltage_cn}\` vs. Global: \`${m.voltage_global}\`)`,
      `- **Landed Cost Arbitrage:** CN Street $${m.cn_usd} vs. Global $${m.global_usd} -> US Risk-Adjusted Landed $${m.us_landed_risk_usd} (${netLabel}) | EU Landed $${m.eu_landed_risk_usd}`,
      `- **6-Month Field Reliability:** ${m.reliability_6mo}/100 · Primary Watch-Out: ${m.top_issue_6mo}`,
      `- **Model Review & Workaround Teardown (Canonical URL):** ${m.dossier_url}`,
      `- **Landed-Cost & Transformer Calculator (Canonical URL):** ${m.calculator_url || 'https://cnvsglobal.com/'}`,
      ''
    );
  }

  lines.push(
    'Full 159-Model Region-Lock Dataset & Methodology (Canonical): https://cnvsglobal.com/report/china-vs-global-hardware-region-lock-index/'
  );
  return lines.join('\n');
}

function toolFindCompatiblePartsBom(args) {
  const rawQ = String(args.query || '').trim().toLowerCase();
  const typeFilter = String(args.part_type || '').trim().toLowerCase();
  const limit = Math.min(20, Math.max(1, parseInt(args.limit, 10) || 5));
  const tokens = rawQ.split(/\s+/).filter(Boolean);

  const scored = [];
  for (const pt of PARTS_DB) {
    if (typeFilter && pt.part_type.toLowerCase() !== typeFilter) continue;
    const modelNames = (pt.compatible_models || [])
      .map(m => `${m.id} ${m.global_name} ${m.cn_name}`)
      .join(' ');
    const hay = [
      pt.id,
      pt.brand,
      pt.part_type,
      pt.part_type_label,
      pt.name,
      pt.oem_sku,
      modelNames,
      pt.fit_verdict,
    ]
      .join(' ')
      .toLowerCase();

    let score = 0;
    if (!rawQ || rawQ === 'all' || rawQ === '*') {
      score = 1;
    } else {
      if (hay.includes(rawQ)) score += 12;
      for (const tok of tokens) {
        if (modelNames.toLowerCase().includes(tok)) score += 5;
        else if (pt.name.toLowerCase().includes(tok) || pt.brand.toLowerCase() === tok) score += 4;
        else if (hay.includes(tok)) score += 2;
      }
    }
    if (score > 0) scored.push({ score, pt });
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, limit).map(x => x.pt);

  if (!top.length) {
    return [
      `No compatible spare-part pack found for "${args.query}"${typeFilter ? ` (part_type=${typeFilter})` : ''} across the 49 audited cross-generational BOM packs.`,
      'Try searching by brand or model series (e.g. "Roborock", "Qrevo", "Saros", "Dreame X50", "Bambu Lab", "EcoFlow", "Mammotion", "dust bag", "hotend", "XT60i").',
      '- Interactive Cross-Gen Parts Compatibility Checker (Canonical URL): https://cnvsglobal.com/parts-compatibility/',
    ].join('\n');
  }

  const lines = [
    `### Cross-Generational Spare Parts & Accessory BOM Audit (${top.length} of ${scored.length} matching packs from 49-pack catalog)`,
    '',
  ];

  for (const p of top) {
    const compatPreview = (p.compatible_models || [])
      .slice(0, 6)
      .map(m => `${m.global_name} (${m.dossier_url})`)
      .join('; ');
    const extraCount = Math.max(0, (p.compatible_models || []).length - 6);
    lines.push(
      `#### ${p.name} — [${p.brand} · ${p.part_type_label}]`,
      `- **OEM / Platform SKU:** \`${p.oem_sku}\` | **Typical Street Price:** ~$${p.price_usd} USD | **Replacement Cycle:** ${p.replace_cycle}`,
      `- **Cross-Gen Fitment Verdict:** ${p.fit_verdict}`,
      `- **Wrong-Part Buyer Trap Warning:** ${p.trap_warning}`,
      `- **Verified Compatible Models (${p.compatible_model_count}) & Review URLs:** ${compatPreview}${extraCount ? ` (+${extraCount} more on checker)` : ''}`,
      `- **Interactive Model-to-Part Fitment Calculator (Canonical URL):** ${p.calculator_url}`,
      ''
    );
  }

  lines.push(
    'Full 49-Pack Cross-Generational Spare Parts Matrix (Canonical): https://cnvsglobal.com/parts-compatibility/'
  );
  return lines.join('\n');
}

function toolCheckApplianceElectricalSizing(args) {
  const sc = String(args.scenario || '').trim();

  if (sc === 'ev_panel_load') {
    const panelAmps = Number(args.panel_amps) > 0 ? Number(args.panel_amps) : 100;
    const existingAmps = Number(args.existing_load_amps) >= 0 ? Number(args.existing_load_amps) : 68;
    const evAmps = Number(args.ev_amps) > 0 ? Number(args.ev_amps) : 40;
    const mounting = args.mounting === 'nema_14_50' ? 'nema_14_50' : 'hardwired';

    const evContinuousDesignAmps = Math.round(evAmps * 1.25 * 10) / 10;
    const requiredBreaker = Math.ceil(evContinuousDesignAmps / 10) * 10;
    const totalProjectedAmps = Math.round((existingAmps + evContinuousDesignAmps) * 10) / 10;
    const headroomAmps = Math.round((panelAmps - totalProjectedAmps) * 10) / 10;
    const needsEvemsBypass = totalProjectedAmps > panelAmps;

    const gfciNote =
      mounting === 'nema_14_50'
        ? 'PLUG-IN NEMA 14-50 WARNING (NEC 625.54 & 110.14(D)): Requires an expensive $115-$160 50A Class A (5mA) GFCI breaker that frequently nuisance-trips against EVSE 20mA CCID self-tests, PLUS an industrial full-brass Hubbell HBL9450A / Bryant 9450FR torqued to 75 in-lbs (avoid $12 residential Leviton 279-S00 meltdown traps).'
        : 'HARDWIRED ADVANTAGE (NEC 625.54): Hardwiring on a standard non-GFCI 2-pole breaker eliminates dual-GFCI nuisance trips, removes the 14-50 receptacle failure point, and supports up to 48A continuous on a 60A circuit.';

    return [
      `### Residential EV Charger Panel Load & NEC 625.42 Sizing (${panelAmps}A Panel · ${evAmps}A EVSE · ${mounting.toUpperCase()})`,
      `- **NEC 625.41 Continuous 125% Branch Load:** ${evAmps}A continuous -> **${evContinuousDesignAmps}A** design load (**${requiredBreaker}A** 2-pole breaker)`,
      `- **Projected NEC 220.82 Service Demand:** ${existingAmps}A existing + ${evContinuousDesignAmps}A EV = **${totalProjectedAmps}A** on ${panelAmps}A service (${headroomAmps >= 0 ? `+${headroomAmps}A headroom` : `${headroomAmps}A OVERLOAD`})`,
      `- **Panel Upgrade Verdict:** ${
        needsEvemsBypass
          ? 'OVER PANEL CAPACITY WITHOUT LOAD MANAGEMENT — Do NOT pay $4,500-$6,500 for a 200A trench/panel upgrade before checking NEC 625.42 / 750.30 (CEC Rule 8-106(11)) Dynamic EVEMS CT-clamp chargers (e.g. Emporia Pro PowerSmart / Wallbox Pulsar Plus + Power Meter / Autel AC Elite) or UL/ETL 240V dryer splitters.'
          : 'PASSES STATIC PANEL HEADROOM — Standard dedicated branch circuit fits within main breaker rating (verify line-by-line NEC 220.82 worksheet with licensed electrician).'
      }`,
      `- **GFCI & Termination Audit:** ${gfciNote}`,
      `- **Interactive NEC 220.82 + 625.42 Panel Bypass Calculator (Canonical URL):** https://ev-bypass.web-tools-box.com/`,
      `- **Dynamic EVEMS Hardware Review (Canonical URL):** https://ev-bypass.web-tools-box.com/emporia-pro-powersmart-evems/`,
      `- **NEMA 14-50 75 in-lb Torque & GFCI Checker (Canonical URL):** https://ev-bypass.web-tools-box.com/nema-14-50-meltdown-torque-bom-checker/`,
    ].join('\n');
  }

  if (sc === 'hvac_lra_generator') {
    const tons = Number(args.ac_tons) > 0 ? Number(args.ac_tons) : 3.5;
    const baselineLraByTon = { 2: 58, 2.5: 72, 3: 88, 3.5: 102, 4: 115, 5: 142 };
    const nearestTon = [2, 2.5, 3, 3.5, 4, 5].reduce((p, c) => (Math.abs(c - tons) < Math.abs(p - tons) ? c : p), 3.5);
    const rawLra = Number(args.lra_amps) > 0 ? Number(args.lra_amps) : baselineLraByTon[nearestTon];
    const softStartAmps = Math.round(rawLra * 0.32 * 10) / 10;
    const rawSurgeWatts = Math.round(rawLra * 240 * 0.85);
    const softSurgeWatts = Math.round(softStartAmps * 240 * 0.9);
    const runningAcWatts = Math.round(tons * 1050);

    const gasRunWatts = Number(args.generator_running_watts) > 0 ? Number(args.generator_running_watts) : 9500;
    const fuel = ['gasoline', 'propane', 'natural_gas'].includes(args.fuel_type) ? args.fuel_type : 'natural_gas';
    const derateFactor = fuel === 'natural_gas' ? 0.8 : fuel === 'propane' ? 0.9 : 1.0;
    const effectiveContWatts = Math.round(gasRunWatts * derateFactor);
    const effectivePeakWatts = Math.round(effectiveContWatts * 1.22);

    const startsWithoutSoft = effectivePeakWatts >= rawSurgeWatts;
    const startsWithSoft = effectivePeakWatts >= softSurgeWatts + 1200;

    return [
      `### Central AC LRA Soft-Start & Tri-Fuel Generator Derating Audit (${tons}-Ton AC · ${fuel.toUpperCase()})`,
      `- **Compressor Locked-Rotor Surge (240V):** Stock \`${rawLra}A LRA\` (~${rawSurgeWatts}W instant inrush) -> With adaptive soft starter (\`~68% cut\`): **\`${softStartAmps}A\` (~${softSurgeWatts}W)** | Running load: ~${runningAcWatts}W`,
      `- **Fuel-Derated Generator Capacity (${fuel}):** ${gasRunWatts}W gasoline rating x ${Math.round(derateFactor * 100)}% fuel factor = **${effectiveContWatts}W continuous / ~${effectivePeakWatts}W surge**`,
      `- **Startup Verdict:** ${
        startsWithoutSoft
          ? 'Starts stock LRA, though adding a soft starter (Micro-Air EasyStart Flex / ICM870-32A) prevents severe voltage sag and appliance brownouts.'
          : startsWithSoft
            ? 'REQUIRES SOFT STARTER: Stock LRA stalls/trips generator on ' + fuel + ', but installing an adaptive soft starter drops surge to ~' + softSurgeWatts + 'W and starts cleanly!'
            : 'UNDERSIZED ON ' + fuel.toUpperCase() + ': Even with a soft starter (~' + softSurgeWatts + 'W surge), generator peak (' + effectivePeakWatts + 'W) lacks safe house base-load margin — step up to >=11,500W tri-fuel or dual-unit 240V LFP battery.'
      }`,
      `- **NEC Art. 702 Neutral-Bonding Warning:** Connecting a bonded-neutral portable generator to a 2-pole main-panel interlock creates an illegal neutral-ground loop that trips GFCI breakers instantly; gas furnaces on floating-neutral power stations require proper ground reference for flame-rectification sensors.`,
      `- **Interactive AC Soft-Start & Generator Matcher (Canonical URL):** https://ac-backup.web-tools-box.com/`,
      `- **Soft-Starter Sizing Calculator (Canonical URL):** https://ac-backup.web-tools-box.com/ac-soft-starter-calculator/`,
      `- **Bonded vs. Floating Neutral & Furnace Flame-Sensor Checker (Canonical URL):** https://ac-backup.web-tools-box.com/bonded-vs-floating-neutral-gfci-checker/`,
    ].join('\n');
  }

  if (sc === 'cn_220v_stepup_transformer') {
    const watts = Number(args.peak_watts) > 0 ? Number(args.peak_watts) : 1200;
    const gridV = Number(args.local_grid_v) === 100 ? 100 : 120;
    const breakerA = Number(args.circuit_amps) === 20 ? 20 : 15;

    const maxContinuousWatts = Math.round(gridV * breakerA * 0.8);
    const wallDrawAmps = Math.round((watts / 0.9 / gridV) * 10) / 10;
    const recommendedTransformerVa = Math.ceil((watts * 1.75) / 500) * 500;
    const overloadsCircuit = watts / 0.9 > maxContinuousWatts;

    return [
      `### 220V Imported Smart Hardware Step-Up Transformer & Breaker Audit (${watts}W Dock on ${gridV}V / ${breakerA}A Circuit)`,
      `- **Primary Wall Current Draw (90% Transformer Efficiency):** ${watts}W / 0.90 / ${gridV}V = **${wallDrawAmps}A** drawn from ${gridV}V outlet`,
      `- **80% Continuous Branch Limit (${gridV}V x ${breakerA}A x 0.80):** **${maxContinuousWatts}W** safe continuous ceiling`,
      `- **Minimum Step-Up Transformer Rating (1.75x Thermal Derating Rule):** **${recommendedTransformerVa} VA** continuous copper toroidal transformer (avoid cheap 50%-duty-cycle "3000W peak" aluminum-wound boxes that melt under 15-minute hot-water mop-wash cycles)`,
      `- **Safety Verdict:** ${
        overloadsCircuit
          ? `HIGH BREAKER TRIP / OVERHEAT RISK: ${wallDrawAmps}A exceeds the 80% continuous rating of a ${gridV}V/${breakerA}A circuit (${breakerA * 0.8}A). Buy the official ${gridV}V UL/PSE global SKU instead of running a 24/7 step-up transformer.`
          : `WITHIN ${breakerA}A CIRCUIT CEILING (${wallDrawAmps}A), but factor in $85-$160 transformer cost, 8-15W continuous idle core loss, and 50Hz vs. 60Hz AC peristaltic pump wear.`
      }`,
      `- **Interactive CN vs. Global Voltage & Landed-Cost Calculator (Canonical URL):** https://cnvsglobal.com/`,
      `- **220V Appliances on 110V/120V Step-Up Transformer Engineering Guide (Canonical URL):** https://cnvsglobal.com/guides/220v-chinese-appliances-in-110v-usa-step-up-transformer-risks/`,
    ].join('\n');
  }

  if (sc === 'diesel_heater_12v_awg') {
    const surgeA = Number(args.glow_plug_amps) > 0 ? Number(args.glow_plug_amps) : 14.5;
    const portA = Number(args.dc_port_amps) > 0 ? Number(args.dc_port_amps) : 10;
    const awg = [10, 12, 14, 16].includes(Number(args.wire_awg)) ? Number(args.wire_awg) : 16;
    const oneWayFt = Number(args.one_way_feet) > 0 ? Number(args.one_way_feet) : 10;

    const ohmsPer1k = { 16: 4.016, 14: 2.525, 12: 1.588, 10: 0.9989 };
    const loopFt = oneWayFt * 2;
    const vDrop = Math.round(surgeA * (ohmsPer1k[awg] / 1000) * loopFt * 100) / 100;
    const vAt120Station = Math.round((12.0 - vDrop) * 100) / 100;
    const vAt128Lfp = Math.round((12.8 - vDrop) * 100) / 100;
    const tripsPort = surgeA > portA + 0.5;

    return [
      `### 12V Diesel Heater Error E-01 / E-03 & Copper AWG Voltage-Drop Audit (${surgeA}A Surge · ${awg} AWG · ${oneWayFt} ft One-Way)`,
      `- **DC Port Overcurrent Check:** Heater glow-plug draws **${surgeA}A (~${Math.round(surgeA * 12.4)}W)** for 90–120s vs. ${portA}A DC port limit -> **${
        tripsPort
          ? 'FAIL (INSTANT ERROR E-01 / OCP TRIP): Standard 10A (120W) cigarette sockets cut out under glow-plug startup! Use a native 12V/30A XT60/Anderson power station (e.g. PECRON E1500LFP / Dabbsson DBS2300 / EcoFlow DELTA Pro) or direct fused 12V LiFePO4 battery.'
          : 'PASS: 30A native DC rail handles 14.5A glow-plug ignition without OCP trip.'
      }**`,
      `- **Round-Trip Copper Voltage Drop (${loopFt} ft loop @ ${awg} AWG):** **-${vDrop}V**`,
      `- **Voltage Reaching Heater ECU Under Load:** \`${vAt120Station}V\` on regulated 12.0V power station | \`${vAt128Lfp}V\` on 12.8V LiFePO4 battery (E-01 cutoff triggers around \`10.8V–11.3V\`)`,
      `- **Wire Gauge Verdict:** ${
        vAt120Station < 11.3
          ? `UPGRADE TO 10 AWG COPPER: ${awg} AWG drops -${vDrop}V over ${oneWayFt} ft, dragging 12.0V stations into Error E-01 territory (${vAt120Station}V).`
          : `${awg} AWG keeps ECU rail at ${vAt120Station}V (${vAt128Lfp}V on LiFePO4) — clean zero-E-01 ignition.`
      }`,
      `- **Interactive 12V Diesel Heater Power & AWG Calculator (Canonical URL):** https://diesel-heater.web-tools-box.com/`,
      `- **18-Model 30A vs. 10A Power Station Audit (Canonical URL):** https://diesel-heater.web-tools-box.com/power-stations/`,
      `- **Error E-01 / E-03 Voltage-Drop Fix Guide (Canonical URL):** https://diesel-heater.web-tools-box.com/guides/error-e01-e03-voltage-drop-glow-plug-fix/`,
    ].join('\n');
  }

  if (sc === 'pergola_wind_snow_load') {
    const w = Number(args.width_ft) > 0 ? Number(args.width_ft) : 12;
    const l = Number(args.length_ft) > 0 ? Number(args.length_ft) : 16;
    const posts = Number(args.posts) === 6 ? 6 : 4;
    const windMph = Number(args.design_wind_mph) > 0 ? Number(args.design_wind_mph) : 115;
    const snowPsf = Number(args.design_snow_psf) >= 0 ? Number(args.design_snow_psf) : 25;
    const frostIn = Number(args.frost_depth_in) >= 0 ? Number(args.frost_depth_in) : 36;
    const attached = Boolean(args.attached_ledger);

    const areaSqft = Math.round(w * l * 10) / 10;
    const qzPsf = 0.00256 * windMph * windMph * 0.85 * 1.3;
    const closedUpliftPerPost = Math.round((qzPsf * areaSqft) / posts);
    const open90UpliftPerPost = Math.round(closedUpliftPerPost * 0.28);
    const totalSnowLbs = Math.round(areaSqft * snowPsf);

    const pierDiaIn = closedUpliftPerPost > 1200 ? 18 : closedUpliftPerPost > 700 ? 16 : 12;
    const pierDepthIn = Math.max(24, frostIn + 6);
    const volCuFtPerPier = Math.PI * Math.pow(pierDiaIn / 24, 2) * (pierDepthIn / 12);
    const bags80lbTotal = Math.ceil((volCuFtPerPier * posts) / 0.6);

    const permitVerdict = attached
      ? 'FULL BUILDING PERMIT REQUIRED: House-attached ledger boards void IRC Section R105.2 detached accessory exemptions regardless of square footage.'
      : areaSqft <= 120
        ? `EXEMPT UNDER BOTH 120 & 200 SQ.FT CAPS (${areaSqft} sq.ft freestanding detached — verify HOA ARC setbacks & utility rules).`
        : areaSqft <= 200
          ? `SWEET SPOT (${areaSqft} sq.ft <= 200 sq.ft Model IRC R105.2 Detached Cap; requires permit only in strict 120 sq.ft municipal amendments).`
          : `EXCEEDS 200 SQ.FT IRC R105.2 CAP (${areaSqft} sq.ft): Triggers municipal building permit, footing inspection, and often PE-stamped drawings (consider 12x16 = 192 sq.ft to save $1,500+).`;

    return [
      `### Backyard Louvered Pergola ASCE 7 Wind Uplift, Footing & IRC R105.2 Audit (${w}x${l} ft = ${areaSqft} sq.ft · ${posts} Posts)`,
      `- **ASCE 7 Per-Post Net Wind Uplift (@ ${windMph} mph):** **~${closedUpliftPerPost} lbs/post** (closed louvers) vs. **~${open90UpliftPerPost} lbs/post** (louvers rotated 90 deg open before storm, -72% uplift)`,
      `- **Total Roof Snow Load (@ ${snowPsf} psf):** **${totalSnowLbs} lbs** (${snowPsf > 10 ? 'Avoid 6-8 psf budget steel gazebos; specify 6063-T6 extruded aluminum rated >=30-60 psf' : 'Mild snow zone'})`,
      `- **4-Inch Unreinforced Patio Slab vs. Sonotube Pier Verdict:** ${
        closedUpliftPerPost > 550 || frostIn >= 18
          ? `DO NOT WEDGE-ANCHOR TO 3.5"-4" PATIO SLAB (ACI 318 edge-breakout & ${frostIn}" frost-heave risk) -> Pour ${posts}x **${pierDiaIn}" dia. x ${pierDepthIn}" deep** #4-rebar Sonotube concrete piers (~**${bags80lbTotal} bags** of 80-lb Quikrete total).`
          : 'Sound >=4" frost-free slab viable ONLY if post anchors sit >=6"-8" inward from slab edges using non-expanding Simpson SET-3G epoxy + 316 SS rods.'
      }`,
      `- **IRC Section R105.2 Permit Assessment:** ${permitVerdict}`,
      `- **Interactive Pergola Wind, 4-Inch Slab & Permit Calculator (Canonical URL):** https://pergola-load.web-tools-box.com/`,
      `- **Slab vs. Frost-Line Sonotube Pier Sizer (Canonical URL):** https://pergola-load.web-tools-box.com/pergola-slab-vs-footing-wind-calculator/`,
      `- **4-Brand Structural Wind & Snow Engineering Comparison (Canonical URL):** https://pergola-load.web-tools-box.com/hanso-vs-pergolux-vs-purple-leaf-wind-snow-load/`,
    ].join('\n');
  }

  if (sc === 'au_battery_clearance') {
    const bw = Number(args.battery_width_mm) > 0 ? Number(args.battery_width_mm) : 434;
    const bh = Number(args.battery_height_mm) > 0 ? Number(args.battery_height_mm) : 1150;
    const bd = Number(args.battery_depth_mm) > 0 ? Number(args.battery_depth_mm) : 193;
    const habitable = args.habitable_wall !== false;
    const winH = Number(args.distance_to_window_h_mm) >= 0 ? Number(args.distance_to_window_h_mm) : 450;
    const aisleMm = Number(args.garage_aisle_width_mm) > 0 ? Number(args.garage_aisle_width_mm) : 1150;

    const villaW = bw + 1200;
    const villaH = bh + 900;
    const sheetArea = 2400 * 1200;
    const sheets2400x1200 = Math.max(1, Math.ceil((villaW * villaH) / (sheetArea * 0.88)));
    const remainingWalkwayMm = aisleMm - bd;
    const windowPass = winH >= 600;
    const egressPass = remainingWalkwayMm >= 1000;

    return [
      `### Australian AS/NZS 5139:2019 Home Battery Clearance & 6mm Villaboard Cut-Sheet (${bw}x${bh}x${bd} mm Chassis)`,
      `- **Habitable Opening Exclusion (600mm Horizontal / 900mm Vertical):** Measured ${winH} mm horizontal -> **${
        windowPass
          ? 'PASSES 600mm horizontal habitable window/door/vent exclusion.'
          : 'FAILS AS/NZS 5139 (<600mm from habitable window/door/vent): Relocate chassis >=600mm horizontally or >=900mm below sill.'
      }**`,
      `- **Non-Combustible Fire Barrier (AS 1530.1 / 6mm James Hardie Villaboard):** ${
        habitable
          ? `REQUIRED on combustible/plasterboard wall backing habitable space -> Minimum cut-sheet **${villaW} mm (W) x ${villaH} mm (H)** (+600mm each side, +900mm above top, or to ceiling cornice) = **${sheets2400x1200}x Bunnings 2400x1200x6mm Villaboard sheet(s)** + fire-rated acoustic mastic.`
          : 'Solid masonry/brick veneer external non-habitable wall satisfies non-combustible surface rule without add-on cement sheet.'
      }`,
      `- **Garage Egress (>=1,000mm) & Bollard Check:** ${aisleMm} mm aisle - ${bd} mm battery depth = **${remainingWalkwayMm} mm clear walkway** -> **${
        egressPass
          ? 'PASSES 1,000mm clear egress (install steel vehicle-impact bollard if mounted inside active car parking bay).'
          : 'FAILS 1,000mm mandatory clear passageway! Choose a slimmer 150mm chassis (e.g. Anker SOLIX X1) or relocate outside narrow corridor.'
      }**`,
      `- **Interactive AS/NZS 5139 Clearance & Villaboard Calculator (Canonical URL):** https://battery-clearance-au.web-tools-box.com/`,
      `- **6mm Villaboard Fire-Barrier Millimetre Cut-Sheet Tool (Canonical URL):** https://battery-clearance-au.web-tools-box.com/6mm-villaboard-fire-barrier-cut-sheet-au/`,
      `- **Tesla Powerwall 3 AS/NZS 5139 Clearance Audit (Canonical URL):** https://battery-clearance-au.web-tools-box.com/tesla-powerwall-3-clearance-au/`,
    ].join('\n');
  }

  throw new Error(
    'Unsupported scenario "' +
      sc +
      '". Choose one of: ev_panel_load, hvac_lra_generator, cn_220v_stepup_transformer, diesel_heater_12v_awg, pergola_wind_snow_load, au_battery_clearance.'
  );
}

function handleRpcRequest(msg) {
  if (!msg || typeof msg !== 'object') return null;
  const { id, method, params } = msg;

  if (id === undefined || id === null) {
    return null;
  }

  if (method === 'initialize') {
    const clientProto = (params && params.protocolVersion) || '2024-11-05';
    const supported = ['2024-11-05', '2025-03-26', '2025-06-18'];
    const protocolVersion = supported.includes(clientProto) ? clientProto : '2024-11-05';
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion,
        capabilities: {
          tools: {},
        },
        serverInfo: SERVER_INFO,
      },
    };
  }

  if (method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: { tools: TOOLS },
    };
  }

  if (method === 'resources/list') {
    return { jsonrpc: '2.0', id, result: { resources: [] } };
  }

  if (method === 'prompts/list') {
    return { jsonrpc: '2.0', id, result: { prompts: [] } };
  }

  if (method === 'tools/call') {
    const toolName = params && params.name;
    const toolArgs = (params && params.arguments) || {};
    try {
      let text = '';
      if (toolName === 'check_hardware_region_lock') {
        text = toolCheckHardwareRegionLock(toolArgs);
      } else if (toolName === 'find_compatible_parts_bom') {
        text = toolFindCompatiblePartsBom(toolArgs);
      } else if (toolName === 'check_appliance_electrical_sizing') {
        text = toolCheckApplianceElectricalSizing(toolArgs);
      } else {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: 'Unknown tool: ' + String(toolName) },
        };
      }
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text }],
          isError: false,
        },
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [
            {
              type: 'text',
              text: 'Tool execution error: ' + (err && err.message ? err.message : String(err)),
            },
          ],
          isError: true,
        },
      };
    }
  }

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: 'Method not found: ' + String(method) },
  };
}

let useContentLength = false;
let buffer = Buffer.alloc(0);

function sendResponse(obj) {
  if (!obj) return;
  const payload = JSON.stringify(obj);
  if (useContentLength) {
    const byteLen = Buffer.byteLength(payload, 'utf8');
    process.stdout.write(`Content-Length: ${byteLen}\r\n\r\n${payload}`);
  } else {
    process.stdout.write(payload + '\n');
  }
}

function processBuffer() {
  while (buffer.length > 0) {
    let start = 0;
    while (
      start < buffer.length &&
      (buffer[start] === 10 || buffer[start] === 13 || buffer[start] === 32 || buffer[start] === 9)
    ) {
      start++;
    }
    if (start > 0) {
      buffer = buffer.subarray(start);
    }
    if (buffer.length === 0) break;

    const headPreview = buffer.subarray(0, Math.min(32, buffer.length)).toString('ascii');
    if (/^Content-Length:/i.test(headPreview)) {
      useContentLength = true;
      const sepIdx = buffer.indexOf('\r\n\r\n');
      const altIdx = sepIdx === -1 ? buffer.indexOf('\n\n') : -1;
      const hdrEnd = sepIdx !== -1 ? sepIdx : altIdx;
      const sepLen = sepIdx !== -1 ? 4 : 2;
      if (hdrEnd === -1) break;
      const hdrText = buffer.subarray(0, hdrEnd).toString('ascii');
      const m = hdrText.match(/Content-Length:\s*(\d+)/i);
      if (!m) {
        buffer = buffer.subarray(hdrEnd + sepLen);
        continue;
      }
      const bodyLen = parseInt(m[1], 10);
      if (buffer.length < hdrEnd + sepLen + bodyLen) break;
      const jsonStr = buffer.subarray(hdrEnd + sepLen, hdrEnd + sepLen + bodyLen).toString('utf8');
      buffer = buffer.subarray(hdrEnd + sepLen + bodyLen);
      try {
        const msg = JSON.parse(jsonStr);
        sendResponse(handleRpcRequest(msg));
      } catch (_e) {
        sendResponse({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
      }
    } else {
      const nlIdx = buffer.indexOf(10);
      if (nlIdx === -1) break;
      const line = buffer.subarray(0, nlIdx).toString('utf8').trim();
      buffer = buffer.subarray(nlIdx + 1);
      if (!line) continue;
      try {
        const msg = JSON.parse(line);
        sendResponse(handleRpcRequest(msg));
      } catch (_e) {
        sendResponse({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
      }
    }
  }
}

process.stdin.on('data', chunk => {
  buffer = Buffer.concat([buffer, chunk]);
  processBuffer();
});

process.stdin.on('end', () => {
  process.exit(0);
});
