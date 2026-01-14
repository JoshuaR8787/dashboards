# SISMODE Production Dashboard — Hybrid Mode Runbook

## Overview

The production dashboard module now supports **hybrid mode** with automatic fallback between REAL (iDempiere) and SIMULATION data sources.

## Configuration

### Environment Variables

Set these in your environment or `.env` file:

```bash
USE_SIMULATION=0          # 0=REAL, 1=SIMULATION
USE_HYBRID_FALLBACK=1     # 1=Enable fallback to SIM on REAL failure
REQUEST_TIMEOUT=30        # HTTP request timeout (seconds)
LOG_REQUESTS=1            # Log all endpoint requests
```

### iDempiere Credentials

Configure in Odoo: **Settings → Technical → Parameters → System Parameters**

Required parameters:

- `sismode.idempiere.url` → `https://contabilidad.sismode.com/api/v1`
- `sismode.idempiere.user` → `PATRICIO SANCHEZ`
- `sismode.idempiere.password` → `<your_password>` **(REQUIRED)**
- `sismode.idempiere.client_id` → `1000002`
- `sismode.idempiere.role_id` → `1000149`
- `sismode.idempiere.org_id` → `1000012`
- `sismode.idempiere.warehouse_id` → `1000141`

## Modes

### REAL Mode (Production)

```bash
USE_SIMULATION=0
USE_HYBRID_FALLBACK=1
```

- Fetches data from iDempiere
- Falls back to simulation if iDempiere fails
- **Recommended for production demos**

### SIMULATION Mode (Development)

```bash
USE_SIMULATION=1
```

- Always uses simulation data
- Useful for development without iDempiere access

### REAL ONLY Mode (Strict)

```bash
USE_SIMULATION=0
USE_HYBRID_FALLBACK=0
```

- Only uses real iDempiere data
- Fails if iDempiere is unreachable
- **Not recommended for demos**

## Endpoint Registry

All endpoints are registered in `services/endpoints/registry.py`.

### Supported dsh\_\* Endpoints (15 total)

**Production (8):**

- `dsh_rp_ordenesproduccion` — Production Orders Report
- `dsh_op_cumplida` — Completed Production Orders
- `dsh_recurso_actual_v4` — Current Resource Status
- `dsh_visualizacion_recurso_actual_v12` — Resource Visualization
- `dsh_control_balance_mp` — Raw Material Balance
- `dsh_liberacion_materia_prima_v4` — Raw Material Release
- `dsh_reporte_avance_produccion` — Production Progress
- `dsh_itoc_troqueles` — Die/Tooling Report
- `dsh_op` — Production Orders (Generic)

**Maintenance (1):**

- `dsh_reporteparosop5` — Downtime Report

**Inventory (2):**

- `dsh_m_inventoryinternal` — Internal Inventory
- `dsh_bi_total_reporte_clr` — CLR Total Report

**Commercial/Finance (4):**

- `dsh_anexoventas` — Sales Annex
- `dsh_bi_conversion_comercial` — Commercial Conversion
- `dsh_balance_financiero_margen_operativo` — Operating Margin
- `dsh_sis_fact_acct_activity` — Accounting Activity
- `dsh_truput_op` — Throughput per OP

**Assets (1):**

- `dsh_reporteactivosfijos` — Fixed Assets Report

### Aliases

Case-insensitive resolution:

- `dsh_OP_cumplida` → `dsh_op_cumplida`
- `DSH_OP_CUMPLIDA` → `dsh_op_cumplida`

Legacy iv\_\* mapping (automatic):

- `iv_prod_op_status` → `dsh_op_cumplida`
- `iv_prod_kpis` → `dsh_rp_ordenesproduccion`
- `iv_rmt_kpis` → `dsh_control_balance_mp`

## Troubleshooting

### Check Current Mode

Look for this in Odoo server logs on startup:

```
=== SISMODE Services Configuration ===
Mode: REAL with FALLBACK (real data, simulation on failure)
USE_SIMULATION: 0
USE_HYBRID_FALLBACK: 1
...
```

### Verify Endpoint Calls

Each request logs with mode marker:

```
→ Request: dsh_op_cumplida (canonical: dsh_op_cumplida)
✓ [REAL] dsh_op_cumplida → 25 records (1250ms)
```

Or with fallback:

```
→ Request: dsh_op_cumplida
REAL endpoint failed, falling back to SIMULATION: Connection timeout
✓ [FALLBACK] dsh_op_cumplida → 2 records (50ms)
```

### Common Issues

**1. "iDempiere password not configured"**

- Solution: Set `sismode.idempiere.password` in ir.config_parameter

**2. "Authentication failed: HTTP 401"**

- Solution: Verify credentials are correct
- Check user/password in ir.config_parameter

**3. "Connection error during authentication"**

- Solution: Verify `sismode.idempiere.url` is reachable
- Check network connectivity to iDempiere server
- Fallback to SIMULATION will activate automatically if USE_HYBRID_FALLBACK=1

**4. Dashboard shows "N/A" or empty**

- Check browser console for errors
- Verify endpoint mapping in `dashboard_data_service.js`
- Check server logs for endpoint call status

## Testing

### Quick Test (Browser Console)

Open any dashboard and check console:

```javascript
// Should see:
[SISMODE] Fetching from unified controller: /production_dashboard/api/dsh_rp_ordenesproduccion
```

### Server Log Test

Restart Odoo and watch logs:

```bash
# Should see configuration on startup
grep "SISMODE Services Configuration" odoo.log

# Should see endpoint calls
grep "SISMODE" odoo.log | grep "Request:"
```

## Demo Checklist (5-10 minutes)

1. **Preparation (2 min)**

   - Set `USE_SIMULATION=0`, `USE_HYBRID_FALLBACK=1`
   - Restart Odoo
   - Verify iDempiere credentials configured

2. **Demo Flow (5 min)**

   - Open **General Production Dashboard**
   - Show 2 live KPIs (should display real data)
   - Open **Raw Material Transformation Dashboard**
   - Show 1 chart with real data
   - (Optional) Toggle to `USE_SIMULATION=1`, restart, show simulated data

3. **Logs Review (3 min)**
   - Show server logs with `[REAL]` markers
   - Demonstrate fallback by temporarily changing iDempiere URL to invalid
   - Restart, show `[FALLBACK]` markers in logs
   - Dashboard still loads with simulated data

## Next Steps

- Implement remaining endpoint-specific services (currently using generic adapters)
- Add response caching (CACHE_TTL configuration)
- Create admin dashboard for endpoint health monitoring
- Add unit tests for all 15 endpoints
