# SISMODE Production Dashboard — Endpoint Migration Changelog

## 2026-01-12 — Endpoint Migration (iv*\* → dsh*\*) + Hybrid Mode

### Added

**Services Layer (REAL Data)**

- `services/endpoints/registry.py` — Canonical endpoint registry with 15 dsh\_\* endpoints and aliases
- `services/config.py` — Configuration with USE_SIMULATION and USE_HYBRID_FALLBACK flags
- `services/core/http_client.py` — Robust iDempiere HTTP client with token management, OData queries, retry logic
- `services/core/exceptions.py` — Custom exception hierarchy for error handling
- `services/endpoints/_shared/` — Shared utilities (errors.py, http.py, validators.py)
- `services/controllers/main.py` — Unified proxy controller with hybrid REAL→FALLBACK→SIM logic

**Simulation Layer (Updated)**

- `simulation/endpoints/dsh_adapters.py` — Adapter layer mapping dsh\_\* to simulation functions
- `simulation/controllers/main.py` — Added `/simulation/api/dsh/<endpoint_name>` route

**Front-End**

- Updated `static/src/js/shared/dashboard_data_service.js` with endpoint mapping (40+ iv*\* → dsh*\*)

**Documentation**

- `.env.example` — Environment variable configuration template
- `services/documentation/RUNBOOK.md` — Comprehensive hybrid mode runbook

### Changed

- Front-end now routes all dashboard requests through unified `/production_dashboard/api/<endpoint>` controller
- Automatic fallback to simulation if real iDempiere endpoint fails (when USE_HYBRID_FALLBACK=1)

### Removed

- `services/endpoints/%%D/` — Anomalous folder
- Empty `EP/` folders in services/endpoints subdirectories

### Configuration

**Environment Variables:**

```bash
USE_SIMULATION=0          # 0=REAL, 1=SIMULATION
USE_HYBRID_FALLBACK=1     # Enable automatic fallback
REQUEST_TIMEOUT=30        # HTTP timeout (seconds)
```

**iDempiere Credentials (ir.config_parameter):**

- `sismode.idempiere.url`
- `sismode.idempiere.user`
- `sismode.idempiere.password` **(REQUIRED)**
- `sismode.idempiere.client_id`
- `sismode.idempiere.role_id`
- `sismode.idempiere.org_id`
- `sismode.idempiere.warehouse_id`

### Endpoints Supported

**Production (8):** dsh_rp_ordenesproduccion, dsh_op_cumplida, dsh_recurso_actual_v4, dsh_visualizacion_recurso_actual_v12, dsh_control_balance_mp, dsh_liberacion_materia_prima_v4, dsh_reporte_avance_produccion, dsh_itoc_troqueles, dsh_op

**Maintenance (1):** dsh_reporteparosop5

**Inventory (2):** dsh_m_inventoryinternal, dsh_bi_total_reporte_clr

**Commercial/Finance (4):** dsh_anexoventas, dsh_bi_conversion_comercial, dsh_balance_financiero_margen_operativo, dsh_sis_fact_acct_activity, dsh_truput_op

**Assets (1):** dsh_reporteactivosfijos

### Verification

1. Restart Odoo
2. Update module: `odoo-bin -u production_dashboard_module_16`
3. Open General Production Dashboard
4. Check server logs for `[REAL]` or `[FALLBACK]` markers
5. Verify dashboards load without errors

### Next Steps

- Implement endpoint-specific service modules (currently using generic adapters)
- Add response caching layer
- Create endpoint health monitoring dashboard
- Complete unit test coverage
