# SISMODE Production Dashboard — Production Testing Guide

**Module**: `production_dashboard_module_16`  
**Purpose**: Verify endpoint functionality in production environment  
**Date**: 2026-01-18

---

## Pre-Testing Checklist

Before testing endpoints in production, ensure:

- [ ] All corrections from `corrections_completed.md` have been applied
- [ ] `registry.py` has been updated with correct `view_name` values
- [ ] Module has been restarted in Odoo
- [ ] Database connection to iDempiere is active
- [ ] `USE_SIMULATION` is set to `False` in configuration

---

## Testing Strategy

### Phase 1: Critical Endpoints (Recently Fixed)

These endpoints were corrected and MUST be tested first:

#### 1. `dsh_rp_ordenesproduccion`

**Test Query**:

```sql
-- Direct SQL test
SELECT * FROM adempiere.dsh_rp_ordenesproduccion LIMIT 5;
```

**Expected Result**: Returns production order data

**Frontend Test**:

```javascript
const data = await fetchEndpoint('dsh_rp_ordenesproduccion', {
    date_from: '2025-01-01',
    date_to: '2025-01-31'
});
console.log('Orders count:', data.length);
```

**Success Criteria**:

- ✅ Query executes without errors
- ✅ Returns array of order objects
- ✅ Contains expected fields: `documentno`, `product_code`, `qty_ordenada`

---

#### 2. `dsh_op_cumplida`

**Test Query**:

```sql
SELECT * FROM adempiere.dsh_op_cumplida 
WHERE datefinish >= '2025-01-01' 
LIMIT 5;
```

**Expected Result**: Returns completed orders

**Frontend Test**:

```javascript
const data = await fetchEndpoint('dsh_op_cumplida', {
    date_from: '2025-01-01',
    date_to: '2025-01-31'
});
console.log('Completed orders:', data.length);
```

**Success Criteria**:

- ✅ Query executes without errors
- ✅ Returns completed orders only
- ✅ Contains fields: `qty_entregada`, `qty_scrap`, `fecha_terminada`

---

#### 3. `dsh_balance_financiero_margen_operativo`

**Test Query**:

```sql
SELECT * FROM adempiere.dsh_Balance_Financiero_Margen_Operativo LIMIT 5;
```

**Note**: View name has uppercase letters (B, F, M, O)

**Expected Result**: Returns financial balance data

**Success Criteria**:

- ✅ Query executes without errors
- ✅ Returns financial data
- ✅ Contains fields: `revenue`, `costs`, `operating_margin_pct`

---

### Phase 2: Case-Sensitive Endpoints

These endpoints have mixed-case SQL view names:

#### 4. `dsh_visualiza_rcs_v12`

**SQL View**: `dsh_visualiza_rcs_V12` (V uppercase)

**Test Query**:

```sql
SELECT * FROM adempiere.dsh_visualiza_rcs_V12 LIMIT 5;
```

**Success Criteria**:

- ✅ Respects case sensitivity
- ✅ Returns resource visualization data

---

#### 5. `dsh_reporteparosop5`

**SQL View**: `dsh_reporteparosOP5` (OP uppercase)

**Test Query**:

```sql
SELECT * FROM adempiere.dsh_reporteparosOP5 
WHERE created >= '2025-01-01' 
LIMIT 5;
```

**Success Criteria**:

- ✅ Returns downtime/stoppage data
- ✅ Contains fields: `machine_id`, `downtime_hours`, `reason`

---

#### 6. `dsh_anexoventas`

**SQL View**: `dsh_AnexoVentas` (A and V uppercase)

**Test Query**:

```sql
SELECT * FROM adempiere.dsh_AnexoVentas 
WHERE dateinvoiced >= '2025-01-01' 
LIMIT 5;
```

**Status**: ⚠️ Currently under development - may have query errors

**Success Criteria**:

- ⚠️ Query may fail - document specific error
- ⚠️ If successful, verify invoice data structure

---

### Phase 3: All Other Endpoints

Test remaining endpoints systematically:

#### Production Endpoints (7 remaining)

| Endpoint | SQL View | Test Priority |
|----------|----------|---------------|
| `dsh_recurso_actual_v4` | `dsh_recurso_actual_v4` | HIGH |
| `dsh_control_balance_mp` | `dsh_control_balance_mp` | HIGH |
| `dsh_liberacion_materia_prima_v4` | `dsh_liberacion_mp_v4` | MEDIUM |
| `dsh_reporte_avance_produccion` | `dsh_reporte_avance_produccion` | MEDIUM |
| `dsh_itoc_troqueles` | `dsh_itoc_troqueles` | LOW |
| `dsh_op` | `dsh_op` | MEDIUM |
| `dsh_reporte_ordenes_trabajo` | `dsh_reporte_ordenes_trabajo` | MEDIUM |

#### Inventory Endpoints (2)

| Endpoint | SQL View | Test Priority |
|----------|----------|---------------|
| `dsh_m_inventoryinternal` | `dsh_m_inventoryinternal` | HIGH |
| `dsh_bi_total_reporte_clr` | `dsh_bi_total_reporte_clr` | MEDIUM |

#### Commercial/Finance Endpoints (4 remaining)

| Endpoint | SQL View | Test Priority |
|----------|----------|---------------|
| `dsh_bi_conversion_comercial` | `dsh_bi_conversion_comercial` | MEDIUM |
| `dsh_sis_fact_acct_activity` | `dsh_sis_fact_acct_activity` | MEDIUM |
| `dsh_truput_op` | `dsh_truput_op` | LOW |

#### Assets Endpoints (1)

| Endpoint | SQL View | Test Priority |
|----------|----------|---------------|
| `dsh_reporteactivosfijos` | `dsh_reporteactivosfijos` | LOW |

---

## Generic Test Template

For each endpoint, follow this template:

### 1. Direct SQL Test

```sql
-- Replace {view_name} with actual SQL view name
SELECT * FROM adempiere.{view_name} LIMIT 5;
```

**Check**:

- [ ] Query executes without errors
- [ ] Returns data (or empty array if no data exists)
- [ ] Column names match expected response fields

### 2. Backend Registry Test

```python
from services.endpoints import registry

# Test endpoint resolution
endpoint = '{endpoint_name}'
canonical = registry.resolve_endpoint(endpoint)
view_name = registry.get_view_name(canonical)

print(f"Endpoint: {endpoint}")
print(f"Canonical: {canonical}")
print(f"SQL View: {view_name}")

# Verify view exists in database
# (run SQL query with view_name)
```

### 3. Frontend Integration Test

```javascript
async function testEndpoint() {
    try {
        const data = await fetchEndpoint('{endpoint_name}', {
            date_from: '2025-01-01',
            date_to: '2025-01-31'
        });
        
        console.log('✅ Success:', data.length, 'records');
        console.log('Sample:', data[0]);
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}
```

---

## Common Issues and Solutions

### Issue 1: View Not Found

**Error**: `relation "adempiere.{view_name}" does not exist`

**Possible Causes**:

1. View name case mismatch
2. View not created in database
3. Wrong schema (not `adempiere`)

**Solution**:

1. Check exact view name in SQL file
2. Verify view exists: `\dv adempiere.dsh_*` in psql
3. Update `registry.py` with correct case

---

### Issue 2: Permission Denied

**Error**: `permission denied for relation {view_name}`

**Solution**:

```sql
-- Grant permissions
GRANT SELECT ON adempiere.{view_name} TO odoo_user;
```

---

### Issue 3: Column Not Found

**Error**: `column "{column_name}" does not exist`

**Possible Causes**:

1. SQL view structure changed
2. Response contract in registry is outdated

**Solution**:

1. Check actual view columns: `\d+ adempiere.{view_name}`
2. Update `response_contract_keys` in `registry.py`

---

### Issue 4: Timeout

**Error**: Query timeout or slow response

**Solution**:

1. Check view complexity and JOINs
2. Add indexes to frequently filtered columns
3. Optimize WHERE clauses
4. Consider materialized views for complex queries

---

## Test Results Template

Use this template to document test results:

```markdown
## Test Results - {Date}

### Endpoint: {endpoint_name}

**Tester**: {name}  
**Environment**: Production  
**Database**: iDempiere {version}

#### SQL Test
- [ ] Query executed successfully
- [ ] Returned {n} records
- [ ] Execution time: {ms}ms

#### Backend Test
- [ ] Endpoint resolves correctly
- [ ] View name matches SQL
- [ ] Metadata is correct

#### Frontend Test
- [ ] API call successful
- [ ] Data structure correct
- [ ] UI renders properly

#### Issues Found
{List any issues}

#### Notes
{Additional observations}
```

---

## Automated Testing Script

Create a test script to automate endpoint validation:

```python
#!/usr/bin/env python3
"""
Test all endpoints against production database
"""
import psycopg2
from services.endpoints import registry

def test_endpoint_sql(endpoint_name):
    """Test if SQL view exists and is queryable"""
    try:
        canonical = registry.resolve_endpoint(endpoint_name)
        view_name = registry.get_view_name(canonical)
        
        # Connect to database
        conn = psycopg2.connect(
            host="your_host",
            database="idempiere",
            user="odoo_user",
            password="your_password"
        )
        
        cursor = conn.cursor()
        query = f"SELECT * FROM adempiere.{view_name} LIMIT 1"
        cursor.execute(query)
        result = cursor.fetchone()
        
        cursor.close()
        conn.close()
        
        return {
            'endpoint': endpoint_name,
            'view': view_name,
            'status': 'PASS',
            'has_data': result is not None
        }
        
    except Exception as e:
        return {
            'endpoint': endpoint_name,
            'status': 'FAIL',
            'error': str(e)
        }

# Test all endpoints
endpoints = registry.get_all_endpoints()
results = [test_endpoint_sql(ep) for ep in endpoints]

# Print results
for result in results:
    status_icon = '✅' if result['status'] == 'PASS' else '❌'
    print(f"{status_icon} {result['endpoint']}: {result['status']}")
    if result['status'] == 'FAIL':
        print(f"   Error: {result['error']}")
```

---

## Performance Benchmarks

Document query performance for future optimization:

| Endpoint | Records | Avg Time (ms) | Max Time (ms) | Notes |
|----------|---------|---------------|---------------|-------|
| `dsh_rp_ordenesproduccion` | 1000 | 150 | 300 | Acceptable |
| `dsh_op_cumplida` | 500 | 100 | 200 | Good |
| ... | ... | ... | ... | ... |

**Performance Targets**:

- ✅ Good: < 200ms
- ⚠️ Acceptable: 200-500ms
- ❌ Slow: > 500ms (needs optimization)

---

## Sign-off Checklist

Before marking testing as complete:

- [ ] All 19 endpoints tested
- [ ] Critical endpoints (Phase 1) verified
- [ ] Case-sensitive endpoints working
- [ ] All test results documented
- [ ] Performance benchmarks recorded
- [ ] Issues logged and assigned
- [ ] Stakeholders notified

---

## Next Steps After Testing

1. **If all tests pass**:
   - Deploy to production
   - Monitor for 24 hours
   - Document any edge cases

2. **If tests fail**:
   - Document failures in detail
   - Create tickets for each issue
   - Prioritize fixes (BLOCKER → CRITICAL → MAJOR)
   - Re-test after fixes

3. **Ongoing**:
   - Set up monitoring alerts
   - Schedule periodic validation
   - Update documentation as needed

---

**Testing Contact**: {Your Name/Team}  
**Last Updated**: 2026-01-18
