# SISMODE Production Dashboard — DataSource Architecture

## Overview

The production dashboard now uses a **DataSource Registry** architecture that decouples dashboards from iDempiere model names. Dashboards request data via `datasource_id` (e.g., `prod.ordenes_produccion`) instead of directly calling `dsh_*` models.

## Key Benefits

1. **Decoupling**: Dashboards never know about `dsh_*` model names
2. **Flexibility**: Change backend models without touching frontend code
3. **Validation**: Centralized filter validation per datasource
4. **Transformation**: Normalize iDempiere responses to consistent frontend contracts
5. **Simulation**: Identical interface for REAL and SIMULATION modes

## Architecture

```
Dashboard (JS)
    ↓ requests datasource_id (e.g., 'prod.ordenes_produccion')
DataSource Gateway (/production_dashboard/api/datasource/<datasource_id>)
    ↓ validates filters
    ↓ looks up dsh_* model in registry
    ↓ builds OData query
    ↓ calls iDempiere OR simulation
    ↓ transforms response
    ↑ returns normalized JSON {ok, data, metadata}
Dashboard (JS)
    ↑ renders data or error state
```

## DataSource Registry

**Location**: `services/datasources/registry.py`

Each datasource defines:

- `id`: Unique identifier (e.g., `prod.ordenes_produccion`)
- `model`: iDempiere dsh\_\* model name
- `supported_filters`: Allowed filter parameters
- `default_params`: Default OData parameters ($top, $orderby)
- `transformer`: Function to normalize response

### Registered DataSources (14 total)

**Inventory (3)**

- `inv.rotacion_inventario` → `dsh_m_inventoryinternal`
- `inv.solicitudes_vs_liberacion` → `dsh_bi_total_reporte_clr`
- `inv.ordenes_en_cola` → `dsh_op`

**Finance (4)**

- `fin.ventas_anexo` → `dsh_anexoventas`
- `fin.conversion_funnel` → `dsh_bi_conversion_comercial`
- `fin.margen_operativo` → `dsh_balance_financiero_margen_operativo`
- `fin.fact_acct_activity` → `dsh_sis_fact_acct_activity`

**Production (6)**

- `prod.avance_op` → `dsh_reporte_avance_produccion`
- `prod.ordenes_produccion` → `dsh_rp_ordenesproduccion`
- `prod.op_cumplida` → `dsh_op_cumplida`
- `prod.recurso_actual` → `dsh_visualizacion_recurso_actual_v12`
- `prod.paros_op` → `dsh_reporteparosop5`
- `prod.troqueles` → `dsh_itoc_troqueles`

## Frontend Usage

### New Method: `getData(datasource_id, filters)`

```javascript
// In your dashboard component
const dataService = this.env.services.dashboard_data;

// Fetch production orders
const response = await dataService.getData("prod.ordenes_produccion", {
  date_from: "2024-01-01",
  date_to: "2024-01-31",
  estado_actual: "Finalizado",
});

// Handle response
if (response.ok) {
  const orders = response.data;
  console.log(`Received ${response.metadata.record_count} orders`);
  console.log(`Mode: ${response.metadata.mode}`); // REAL, SIM, or FALLBACK
  // Render data
} else {
  console.error(`Error: ${response.error_code} - ${response.message}`);
  // Render error state
}
```

### Error Handling

Always check `response.ok` before accessing `response.data`:

```javascript
const response = await dataService.getData("prod.ordenes_produccion", filters);

if (!response.ok) {
  // Show error message to user
  this.state.error = response.message;
  this.state.data = [];
  return;
}

// Success - use response.data
this.state.data = response.data;
this.state.error = null;
```

### Response Format

**Success:**

```json
{
    "ok": true,
    "data": [...],
    "metadata": {
        "datasource_id": "prod.ordenes_produccion",
        "model": "dsh_rp_ordenesproduccion",
        "mode": "REAL",
        "record_count": 25,
        "duration_ms": 1250
    }
}
```

**Error:**

```json
{
  "ok": false,
  "error_code": "DATASOURCE_NOT_FOUND",
  "message": "Datasource 'invalid.datasource' not found in registry"
}
```

## Simulation Mode

### Toggle Between REAL and SIMULATION

**Environment Variable:**

```bash
USE_SIMULATION=0  # 0=REAL (iDempiere), 1=SIMULATION (fake data)
```

**In Odoo:**
Set in `services/config.py` or via environment variable.

### Simulation Registry

**Location**: `simulation/datasources/registry.py`

Mirrors the services registry structure. Each datasource has a generator function that produces realistic fake data.

### Zero Code Changes

When you toggle `USE_SIMULATION`, dashboards work identically:

- Same datasource_id
- Same filter parameters
- Same response format
- Same error handling

The only difference is the data source (iDempiere vs. simulation).

## Adding a New DataSource

### 1. Register in services/datasources/registry.py

```python
DATASOURCES = {
    # ... existing datasources

    'your_category.your_datasource': {
        'model': 'dsh_your_model',
        'description': 'Your datasource description',
        'supported_filters': ['date_from', 'date_to', 'your_filter'],
        'default_params': {'$top': 500},
        'transformer': 'transform_your_datasource'
    },
}

def transform_your_datasource(records):
    """Transform dsh_your_model to frontend format."""
    return [{
        'field1': r.get('field1'),
        'field2': float(r.get('field2', 0)),
        # ... normalize fields
    } for r in records]
```

### 2. Add simulation generator in simulation/datasources/registry.py

```python
def generate_your_datasource(filters):
    """Generate simulated data for your datasource."""
    return [{
        'field1': 'Sample Value',
        'field2': random.uniform(100, 1000),
        # ... generate realistic fake data
    } for _ in range(10)]

# Add to generators dict
generators = {
    # ... existing generators
    'your_category.your_datasource': generate_your_datasource,
}
```

### 3. Use in dashboard

```javascript
const response = await dataService.getData("your_category.your_datasource", {
  date_from: "2024-01-01",
  your_filter: "value",
});
```

## Configuration

### Required Environment Variables

```bash
# Simulation mode
USE_SIMULATION=0          # 0=REAL, 1=SIMULATION
USE_HYBRID_FALLBACK=1     # Enable automatic fallback to simulation on error

# iDempiere connection
# (configured in Odoo ir.config_parameter)
sismode.idempiere.url=https://contabilidad.sismode.com/api/v1
sismode.idempiere.user=PATRICIO SANCHEZ
sismode.idempiere.password=<your_password>
sismode.idempiere.client_id=1000002
sismode.idempiere.role_id=1000149
sismode.idempiere.org_id=1000012
sismode.idempiere.warehouse_id=1000141
```

### Switching Modes

**Development (Simulation):**

```bash
USE_SIMULATION=1
# Restart Odoo
docker restart odoo-16-env-simulation-1
```

**Production (Real Data with Fallback):**

```bash
USE_SIMULATION=0
USE_HYBRID_FALLBACK=1
# Restart Odoo
docker restart odoo-16-env-simulation-1
```

**Production (Real Data Only, No Fallback):**

```bash
USE_SIMULATION=0
USE_HYBRID_FALLBACK=0
# Restart Odoo
docker restart odoo-16-env-simulation-1
```

## Troubleshooting

### Check Current Mode

Look for this in Odoo server logs on startup:

```
=== SISMODE Services Configuration ===
Mode: REAL with FALLBACK (real data, simulation on failure)
USE_SIMULATION: 0
USE_HYBRID_FALLBACK: 1
```

### Verify DataSource Calls

Each request logs with datasource_id and mode:

```
→ DataSource Request: prod.ordenes_produccion → dsh_rp_ordenesproduccion
✓ [REAL] prod.ordenes_produccion → 25 records (1250ms)
```

Or with fallback:

```
→ DataSource Request: prod.ordenes_produccion → dsh_rp_ordenesproduccion
REAL datasource failed, falling back to SIMULATION: Connection timeout
✓ [FALLBACK] prod.ordenes_produccion → 10 records (50ms)
```

### Common Errors

**DATASOURCE_NOT_FOUND**

- Datasource not registered in `services/datasources/registry.py`
- Check spelling of datasource_id

**INVALID_FILTERS**

- Filter parameter not in `supported_filters` list
- Check datasource definition for allowed filters

**NETWORK_ERROR**

- iDempiere unreachable
- Check `sismode.idempiere.url` configuration
- Verify network connectivity
- If `USE_HYBRID_FALLBACK=1`, will automatically use simulation

## Migration from Old Endpoints

### Before (Direct dsh\_\* calls):

```javascript
// ❌ OLD: Hardcoded endpoint
const data = await this.dataService.fetchData(
  "/production_dashboard/api/dsh_rp_ordenesproduccion"
);
```

### After (DataSource registry):

```javascript
// ✅ NEW: Datasource ID
const response = await this.dataService.getData(
  "prod.ordenes_produccion",
  filters
);
if (response.ok) {
  const data = response.data;
  // ... use data
}
```

## Benefits Summary

✅ **No hardcoded endpoints in dashboards**  
✅ **Centralized filter validation**  
✅ **Consistent error handling**  
✅ **Automatic response transformation**  
✅ **Seamless REAL ↔ SIMULATION toggle**  
✅ **Hybrid fallback for reliability**  
✅ **Easy to add new datasources**  
✅ **Frontend never knows about dsh\_\* models**
