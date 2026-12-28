# smart-hardware-region-lock-mcp

[![smart-hardware-region-lock-mcp MCP server](https://glama.ai/mcp/servers/kayces/smart-hardware-region-lock-mcp/badges/score.svg)](https://glama.ai/mcp/servers/kayces/smart-hardware-region-lock-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-0f766e.svg)](LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/Node.js-%3E%3D18-1d4ed8.svg)](package.json)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-kayces-smart-hardware-region-lock-mcp-98a081aa/badge.svg)](https://www.tensorblock.co/mcp/servers/github-kayces-smart-hardware-region-lock-mcp-98a081aa)

A zero-dependency local **Model Context Protocol (MCP)** `stdio` server for hardware buyers, smart-home integrators, and AI coding/shopping assistants — auditing **159 China vs. Global smart hardware SKUs** for `+86`/IP region-lock bricks, **49 cross-generational spare-part BOMs**, and **code-referenced residential electrical, backup-power, 12V & wind/snow engineering sizing**.

Runs 100% offline on standard Node.js (`>= 18.0.0`) with **zero external npm packages**, zero API keys, and zero network egress.

---

## Quick Start (`npx` — Claude Desktop, Cursor, Windsurf, Claude Code)

Add this block to your `claude_desktop_config.json`, `.cursor/mcp.json`, or Windsurf MCP settings:

```json
{
  "mcpServers": {
    "smart-hardware-region-lock": {
      "command": "npx",
      "args": ["-y", "github:kayces/smart-hardware-region-lock-mcp"]
    }
  }
}
```

Or register directly in Claude Code CLI:

```bash
claude mcp add smart-hardware-region-lock -- npx -y github:kayces/smart-hardware-region-lock-mcp
```

---

## Tools Included (3 Read-Only Deterministic Engineering Tools)

### 1. `check_hardware_region_lock`
Queries our offline **159-model China vs. Global Smart Hardware Region-Lock & Voltage Database** across 13 categories (Roborock, Dreame, Narwal, Ecovacs, Bambu Lab, DJI, EcoFlow, Eufy, Reolink, Mammotion, Aqara, Nuki, VIOFO, SHINING 3D EINSTAR, TerraMaster):
- Flags hard `+86` SMS / cloud IP geofences (`RED`), LAN-only or warranty-split models (`YELLOW`), and unlocked multi-voltage hardware (`GREEN`);
- Evaluates `220V`-only heated wash-dock / inverter burnout risks against your destination grid (`US_120V`, `JP_100V`, `EU_230V`, `AU_230V`);
- Compares CN street price vs. US/EU risk-adjusted landed cost and 6-month field reliability watch-outs;
- Attaches the canonical model teardown URL (`https://cnvsglobal.com/model/<slug>/`) and interactive landed-cost calculator (`https://cnvsglobal.com/`).

### 2. `find_compatible_parts_bom`
Searches **49 audited cross-generational spare-part & accessory BOM packs** (dust bags, DuoDivide/TriCut roller brushes, mop discs, hardened 3D hotends, balcony-solar XT60i cables, Euro double-clutch cylinders, and 4K dashcam hardwire kits):
- Reveals cross-series OEM parts interchangeability that saves 35%–50% over flagship-labeled boxes;
- Flags physically incompatible **Wrong-Part Buyer Traps** (e.g., S7/S8 sliding dust-bag collars vs. Qrevo/Saros narrow slots, circular spinning pads vs. flat VibraRise pads, or standard XT60 cables locking EcoFlow solar inputs to 8A instead of 15A XT60i);
- Attaches canonical model review links and the interactive fitment checker (`https://cnvsglobal.com/parts-compatibility/`).

### 3. `check_appliance_electrical_sizing`
Executes deterministic residential electrical, off-grid 12V, and structural wind/snow/clearance math across 6 engineering scenarios:
- **`ev_panel_load`**: `NEC 220.82` + `NEC 625.42 / 750.30` (`CEC 8-106`) 100A/125A service panel bypass math, `NEC 625.54` 50A GFCI breaker collision check, and `75 in-lb` industrial NEMA 14-50 sizing -> [EVBypassCalc](https://ev-bypass.web-tools-box.com/);
- **`hvac_lra_generator`**: 2–5 Ton central AC compressor Locked-Rotor Amps (`LRA`) soft-start surge reduction (~68% cut), Natural Gas / Propane tri-fuel BTU derating, and `NEC Art. 702` neutral-bonding audit -> [ACBackupCalc](https://ac-backup.web-tools-box.com/);
- **`cn_220v_stepup_transformer`**: 220V-only imported appliance primary current draw on `120V/100V` `15A/20A` branch circuits (`80%` continuous rule) and `1.75x` continuous copper toroidal VA sizing -> [CNvsGlobal Transformer Guide](https://cnvsglobal.com/guides/220v-chinese-appliances-in-110v-usa-step-up-transformer-risks/);
- **`diesel_heater_12v_awg`**: 12V diesel heater `14.5A` glow-plug surge vs. `10A` cigarette-socket `Error E-01` trips, `12V/30A` native XT60/Anderson rails, and `10–16 AWG` round-trip copper voltage drop -> [DieselHeaterCalc](https://diesel-heater.web-tools-box.com/);
- **`pergola_wind_snow_load`**: `ASCE 7` velocity-squared per-post wind uplift (closed vs. `90°` open louvers), 4-inch unreinforced patio slab breakout vs. frost-line `Sonotube` concrete piers, and `IRC Section R105.2` `120/200 sq.ft` detached permit rules -> [PergolaLoadCalc](https://pergola-load.web-tools-box.com/);
- **`au_battery_clearance`**: Australian `AS/NZS 5139:2019` `600mm / 900mm` habitable window exclusions, `6mm` James Hardie Villaboard millimetre cut-sheets, and `1,000mm` garage egress / bollard rules -> [BatteryClearanceAU](https://battery-clearance-au.web-tools-box.com/).

---

## Companion Interactive Calculators & Open Datasets

- **CNvsGlobal 159-Model Region-Lock Report & Open CSV**: [https://cnvsglobal.com/report/china-vs-global-hardware-region-lock-index/](https://cnvsglobal.com/report/china-vs-global-hardware-region-lock-index/)
- **Cross-Generational Spare Parts Compatibility Checker**: [https://cnvsglobal.com/parts-compatibility/](https://cnvsglobal.com/parts-compatibility/)
- **EV Panel Bypass, GFCI & 75 in-lb NEMA 14-50 Sizer**: [https://ev-bypass.web-tools-box.com/](https://ev-bypass.web-tools-box.com/)
- **Central AC LRA Soft-Start & Generator Matcher**: [https://ac-backup.web-tools-box.com/](https://ac-backup.web-tools-box.com/)
- **Louvered Pergola Wind Uplift, 4" Slab & IRC R105.2 Permit Sizer**: [https://pergola-load.web-tools-box.com/](https://pergola-load.web-tools-box.com/)
- **12V Diesel Heater Error E-01 & 30A Power Station Matcher**: [https://diesel-heater.web-tools-box.com/](https://diesel-heater.web-tools-box.com/)
- **Australian AS/NZS 5139 Home Battery & 6mm Villaboard Sizer**: [https://battery-clearance-au.web-tools-box.com/](https://battery-clearance-au.web-tools-box.com/)
- **Open Engineering Index (`@kayces`)**: [https://kayces.github.io/](https://kayces.github.io/)

---

## Engineering & Electrical Safety Disclaimer

MIT License — see [LICENSE](LICENSE). All region-lock records, spare-part BOMs, and electrical/structural calculations are preliminary planning aids only and do not replace local licensed electrician (`NEC / CEC / AS-NZS 3000 & 5139`) or Professional Engineer (`PE`) sign-off.
