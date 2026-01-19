# SISMODE Production Dashboard — Endpoints Documentation

**Module**: `production_dashboard_module_16`  
**Version**: 1.0  
**Last Updated**: 2026-01-18

---

## Overview

This document provides a comprehensive reference for all available endpoints in the SISMODE Production Dashboard module. Each endpoint connects to a specific SQL view in the iDempiere/Adempiere database and provides data for dashboard visualizations.

---

## Table of Contents

1. [Production Endpoints](#production-endpoints) (10)
2. [Maintenance Endpoints](#maintenance-endpoints) (1)
3. [Inventory Endpoints](#inventory-endpoints) (2)
4. [Commercial & Finance Endpoints](#commercial--finance-endpoints) (5)
5. [Assets Endpoints](#assets-endpoints) (1)
6. [Endpoint Usage Guide](#endpoint-usage-guide)
7. [Aliases Reference](#aliases-reference)

---

## Production Endpoints

### 1. `dsh_rp_ordenesproduccion`

**Description**: Production Orders Report  
**SQL View**: `dsh_rp_ordenesproduccion`  
**Area**: Production

**Filters**:

- `date_from` - Start date for filtering
- `date_to` - End date for filtering
- `estado_actual` - Current order status

**Response Fields**:

- `documentno` - Order document number
- `product_code` - Product code
- `product_name` - Product name
- `qty_ordenada` - Ordered quantity
- `estado_actual` - Current status
- `fecha_prometida` - Promised date

**Example Usage**:

```javascript
const data = await fetchEndpoint('dsh_rp_ordenesproduccion', {
    date_from: '2024-01-01',
    date_to: '2024-01-31',
    estado_actual: 'En Proceso'
});
```

---

### 2. `dsh_op_cumplida`

**Description**: Completed Production Orders  
**SQL View**: `dsh_op_cumplida`  
**Area**: Production

**Filters**:

- `date_from` - Start date
- `date_to` - End date

**Response Fields**:

- `documentno` - Order number
- `qty_entregada` - Delivered quantity
- `qty_scrap` - Scrap quantity
- `fecha_terminada` - Completion date
- `cliente` - Customer name

**Use Case**: Track completed orders, analyze scrap rates, monitor delivery performance

---

### 3. `dsh_recurso_actual_v4`

**Description**: Current Resource Status (v4)  
**SQL View**: `dsh_recurso_actual_v4`  
**Area**: Production

**Filters**:

- `resource_id` - Specific resource ID

**Response Fields**:

- `resource_name` - Resource/machine name
- `status` - Current status
- `current_op` - Current production order
- `utilization_pct` - Utilization percentage

**Use Case**: Real-time monitoring of machine status and utilization

---

### 4. `dsh_visualiza_rcs_v12`

**Description**: Resource Visualization (v12)  
**SQL View**: `dsh_visualiza_rcs_V12` *(note: V uppercase)*  
**Area**: Production

**Filters**:

- `area` - Production area
- `resource_id` - Resource ID

**Response Fields**:

- `resource_name` - Resource name
- `documentno` - Current order number
- `porcentaje_total` - Total percentage
- `color` - Status color indicator
- `status` - Current status

**Aliases**: `dsh_visualizacion_recurso_actual_v12`, `dsh_visualizacion_recurso_actual_V12`

**Use Case**: Visual dashboard for resource status with color-coded indicators

---

### 5. `dsh_control_balance_mp`

**Description**: Raw Material Balance Control  
**SQL View**: `dsh_control_balance_mp`  
**Area**: Production

**Filters**:

- `material_code` - Material code
- `date_from` - Start date
- `date_to` - End date

**Response Fields**:

- `material_code` - Material code
- `material_name` - Material name
- `balance` - Current balance
- `consumed` - Consumed quantity
- `received` - Received quantity

**Use Case**: Track raw material consumption and inventory balance

---

### 6. `dsh_liberacion_materia_prima_v4`

**Description**: Raw Material Release (v4)  
**SQL View**: `dsh_liberacion_mp_v4`  
**Area**: Production

**Filters**:

- `op_codigo` - Production order code
- `date_from` - Start date

**Response Fields**:

- `op_codigo` - Order code
- `material_code` - Material code
- `qty_released` - Released quantity
- `release_date` - Release date
- `fecha_liberacion_sugerida` - Suggested release date

**Aliases**: `dsh_liberacion_mp_v4`

**Use Case**: Monitor material release timing and delays

---

### 7. `dsh_reporte_avance_produccion`

**Description**: Production Progress Report  
**SQL View**: `dsh_reporte_avance_produccion`  
**Area**: Production

**Filters**:

- `date_from` - Start date
- `date_to` - End date
- `area` - Production area

**Response Fields**:

- `op_codigo` - Order code
- `progress_pct` - Progress percentage
- `qty_produced` - Quantity produced
- `qty_pending` - Pending quantity

**Use Case**: Track production order progress and backlog

---

### 8. `dsh_itoc_troqueles`

**Description**: Die/Tooling ITOC Report  
**SQL View**: `dsh_itoc_troqueles`  
**Area**: Production

**Filters**:

- `troquel_id` - Die/tool ID

**Response Fields**:

- `troquel_id` - Die ID
- `troquel_name` - Die name
- `status` - Current status
- `last_maintenance` - Last maintenance date

**Use Case**: Track die usage and maintenance schedules

---

### 9. `dsh_op`

**Description**: Production Orders (Generic)  
**SQL View**: `dsh_op`  
**Area**: Production

**Filters**:

- `op_codigo` - Order code
- `date_from` - Start date
- `date_to` - End date

**Response Fields**:

- `documentno` - Document number
- `product_code` - Product code
- `qty_ordenada` - Ordered quantity
- `estado_actual` - Current status

**Use Case**: General production order queries and pending orders

---

### 10. `dsh_reporte_ordenes_trabajo`

**Description**: Work Orders Report  
**SQL View**: `dsh_reporte_ordenes_trabajo`  
**Area**: Production

**Filters**:

- `op_codigo` - Order code
- `date_from` - Start date
- `date_to` - End date
- `resource_id` - Resource ID

**Response Fields**:

- `documentno` - Document number
- `tocworkcenter` - Work center
- `datestart` - Start date
- `datefinish` - Finish date
- `estado` - Status
- `line` - Line number

**Use Case**: Detailed work order tracking by work center

---

## Maintenance Endpoints

### 11. `dsh_reporteparosop5`

**Description**: Downtime Report (OP5)  
**SQL View**: `dsh_reporteparosOP5` *(note: OP uppercase)*  
**Area**: Maintenance

**Filters**:

- `date_from` - Start date
- `date_to` - End date
- `machine_id` - Machine ID

**Response Fields**:

- `machine_id` - Machine identifier
- `downtime_hours` - Hours of downtime
- `reason` - Downtime reason
- `start_time` - Start time
- `end_time` - End time

**Aliases**: `DSH_REPORTEPAROSOP5`, `dsh_reporteparosOp5`

**Use Case**: Analyze machine downtime and maintenance needs

---

## Inventory Endpoints

### 12. `dsh_m_inventoryinternal`

**Description**: Internal Inventory Report  
**SQL View**: `dsh_m_inventoryinternal`  
**Area**: Inventory

**Filters**:

- `warehouse_id` - Warehouse ID
- `material_code` - Material code

**Response Fields**:

- `material_code` - Material code
- `material_name` - Material name
- `warehouse` - Warehouse name
- `qty_onhand` - Quantity on hand
- `qty_reserved` - Reserved quantity

**Use Case**: Track internal inventory levels and reservations

---

### 13. `dsh_bi_total_reporte_clr`

**Description**: CLR Total Report (BI)  
**SQL View**: `dsh_bi_total_reporte_clr`  
**Area**: Inventory

**Filters**:

- `date_from` - Start date
- `date_to` - End date

**Response Fields**:

- `material_code` - Material code
- `total_consumed` - Total consumed
- `total_received` - Total received
- `variance` - Variance

**Use Case**: Business intelligence for material consumption and receipt analysis

---

## Commercial & Finance Endpoints

### 14. `dsh_anexoventas`

**Description**: Sales Annex Report  
**SQL View**: `dsh_AnexoVentas` *(note: A and V uppercase)*  
**Area**: Commercial/Finance

**Filters**:

- `date_from` - Start date
- `date_to` - End date
- `client_id` - Client ID

**Response Fields**:

- `client_name` - Client name
- `invoice_no` - Invoice number
- `amount` - Amount
- `date` - Date

**Aliases**: `dsh_AnexoVentas`, `dsh_ANEXOVENTAS`

**Status**: ⚠️ Currently under development (may have query issues)

**Use Case**: Sales reporting and tax compliance

---

### 15. `dsh_bi_conversion_comercial`

**Description**: Commercial Conversion (BI)  
**SQL View**: `dsh_bi_conversion_comercial`  
**Area**: Commercial/Finance

**Filters**:

- `date_from` - Start date
- `date_to` - End date

**Response Fields**:

- `period` - Period
- `leads` - Number of leads
- `conversions` - Number of conversions
- `conversion_rate` - Conversion rate percentage

**Use Case**: Track sales funnel conversion metrics

---

### 16. `dsh_balance_financiero_margen_operativo`

**Description**: Financial Balance - Operating Margin  
**SQL View**: `dsh_Balance_Financiero_Margen_Operativo` *(note: B, F, M, O uppercase)*  
**Area**: Commercial/Finance

**Filters**:

- `date_from` - Start date
- `date_to` - End date

**Response Fields**:

- `period` - Period
- `revenue` - Revenue
- `costs` - Costs
- `operating_margin_pct` - Operating margin percentage

**Use Case**: Financial performance analysis

---

### 17. `dsh_sis_fact_acct_activity`

**Description**: Accounting Activity (SIS)  
**SQL View**: `dsh_sis_fact_acct_activity`  
**Area**: Commercial/Finance

**Filters**:

- `date_from` - Start date
- `date_to` - End date
- `account_id` - Account ID

**Response Fields**:

- `account_id` - Account ID
- `account_name` - Account name
- `debit` - Debit amount
- `credit` - Credit amount
- `balance` - Balance

**Use Case**: Detailed accounting activity tracking

---

### 18. `dsh_truput_op`

**Description**: Throughput per OP  
**SQL View**: `dsh_truput_op`  
**Area**: Commercial/Finance

**Filters**:

- `op_codigo` - Order code
- `date_from` - Start date
- `date_to` - End date

**Response Fields**:

- `op_codigo` - Order code
- `throughput` - Throughput value
- `cycle_time` - Cycle time
- `efficiency` - Efficiency percentage

**Use Case**: Analyze production throughput and efficiency

---

## Assets Endpoints

### 19. `dsh_reporteactivosfijos`

**Description**: Fixed Assets Report  
**SQL View**: `dsh_reporteactivosfijos`  
**Area**: Assets

**Filters**:

- `asset_category` - Asset category

**Response Fields**:

- `asset_id` - Asset ID
- `asset_name` - Asset name
- `category` - Category
- `acquisition_date` - Acquisition date
- `book_value` - Book value

**Use Case**: Fixed asset tracking and depreciation

---

## Endpoint Usage Guide

### General Endpoint Call Pattern

```javascript
// Frontend example
import { dashboardDataService } from '@/services/dashboard_data_service';

async function fetchProductionOrders() {
    try {
        const data = await dashboardDataService.fetchEndpoint(
            'dsh_rp_ordenesproduccion',
            {
                date_from: '2024-01-01',
                date_to: '2024-01-31',
                estado_actual: 'En Proceso'
            }
        );
        console.log('Orders:', data);
    } catch (error) {
        console.error('Error fetching orders:', error);
    }
}
```

### Python Backend Example

```python
from services.endpoints import registry

# Resolve endpoint (handles aliases)
canonical_name = registry.resolve_endpoint('dsh_OP_cumplida')
# Returns: 'dsh_op_cumplida'

# Get SQL view name
view_name = registry.get_view_name('dsh_op_cumplida')
# Returns: 'dsh_op_cumplida'

# Get endpoint metadata
metadata = registry.get_metadata('dsh_op_cumplida')
# Returns: {
#     'name': 'dsh_op_cumplida',
#     'area': 'production',
#     'view_name': 'dsh_op_cumplida',
#     'primary_filters': ['date_from', 'date_to'],
#     ...
# }
```

---

## Aliases Reference

The following aliases are supported for backward compatibility and case-insensitive resolution:

### Case Variations

- `dsh_OP_cumplida` → `dsh_op_cumplida`
- `dsh_Op_Cumplida` → `dsh_op_cumplida`
- `DSH_OP_CUMPLIDA` → `dsh_op_cumplida`
- `dsh_AnexoVentas` → `dsh_anexoventas`
- `dsh_ANEXOVENTAS` → `dsh_anexoventas`
- `DSH_REPORTEPAROSOP5` → `dsh_reporteparosop5`
- `dsh_reporteparosOP5` → `dsh_reporteparosop5`
- `dsh_reporteparosOp5` → `dsh_reporteparosop5`

### Short Names

- `dsh_liberacion_mp_v4` → `dsh_liberacion_materia_prima_v4`
- `dsh_visualizacion_recurso_actual_v12` → `dsh_visualiza_rcs_v12`
- `dsh_visualiza_rcs_V12` → `dsh_visualiza_rcs_v12`
- `dsh_visualizacion_recurso_actual_V12` → `dsh_visualiza_rcs_v12`

### Legacy iv_* Mappings

- `iv_prod_op_status` → `dsh_op_cumplida`
- `iv_prod_kpis` → `dsh_rp_ordenesproduccion`
- `iv_rmt_kpis` → `dsh_control_balance_mp`
- `iv_maint_kpis` → `dsh_reporteparosop5`

---

## Testing Endpoints

### Simulation Mode

All endpoints support simulation mode for development and testing:

```python
# In config
USE_SIMULATION = True

# Endpoints will return mock data from dsh_adapters.py
```

### Production Mode

```python
# In config
USE_SIMULATION = False

# Endpoints will query real iDempiere SQL views
```

### Validation Script

Run the validation script to check endpoint consistency:

```bash
cd addons/production_dashboard_module_16
python validate_endpoints.py
```

---

## Important Notes

### SQL View Naming

Some SQL views use mixed case (uppercase letters):

- `dsh_visualiza_rcs_V12` (V uppercase)
- `dsh_reporteparosOP5` (OP uppercase)
- `dsh_AnexoVentas` (A and V uppercase)
- `dsh_Balance_Financiero_Margen_Operativo` (B, F, M, O uppercase)

The registry correctly maps to these exact names. Always use the canonical lowercase name when calling endpoints; the registry will resolve to the correct SQL view name.

### Date Filtering

Most endpoints support `date_from` and `date_to` filters. Format: `YYYY-MM-DD`

### Error Handling

All endpoints should implement proper error handling:

- Return empty array `[]` if no data found
- Return error object `{ error: 'message' }` on failure
- Never crash the frontend on backend errors

---

## Support

For issues or questions about endpoints:

1. Check this documentation
2. Run `validate_endpoints.py` to verify configuration
3. Review SQL view definitions in `sismode_views_dashboard_reportes_20260107.sql`
4. Check adapter implementations in `simulation/endpoints/dsh_adapters.py`

---

**Last Updated**: 2026-01-18  
**Total Endpoints**: 19  
**Module Version**: 1.0
