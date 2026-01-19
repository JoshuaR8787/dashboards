# SISMODE Endpoint Registry — Correcciones Finales

**Fecha**: 2026-01-18  
**Estado**: ✅ COMPLETADO

---

## Resumen Ejecutivo

Se corrigió el `registry.py` para que los nombres de vistas (`view_name`) coincidan **EXACTAMENTE** con los nombres reales de las vistas SQL en la base de datos PostgreSQL/iDempiere.

**Principio aplicado**: El archivo SQL es la **fuente de verdad** → El registry debe reflejarlo.

---

## Correcciones Aplicadas

### 1. `dsh_visualiza_rcs_v12`

**Estado en BD**: ✅ Funciona correctamente como `dsh_visualiza_rcs_V12` (con V mayúscula)

```python
# ANTES (INCORRECTO)
{
    'name': 'dsh_visualizacion_recurso_actual_v12',
    'view_name': 'dsh_visualizacion_recurso_actual_v12',
}

# DESPUÉS (CORRECTO)
{
    'name': 'dsh_visualiza_rcs_v12',  # nombre canónico (lowercase)
    'view_name': 'dsh_visualiza_rcs_V12',  # nombre REAL en SQL (con V mayúscula)
}
```

**Aliases agregados**:

- `dsh_visualizacion_recurso_actual_v12` → `dsh_visualiza_rcs_v12`
- `dsh_visualiza_rcs_V12` → `dsh_visualiza_rcs_v12`
- `dsh_visualizacion_recurso_actual_V12` → `dsh_visualiza_rcs_v12`

**Adapter actualizado**: `dsh_visualiza_rcs_v12()`

---

### 2. `dsh_reporteparosop5`

**Estado en BD**: ✅ Funciona correctamente como `dsh_reporteparosOP5` (con OP mayúsculas)

```python
# ANTES (INCORRECTO)
{
    'name': 'dsh_reporteparosop5',
    'view_name': 'dsh_reporteparosop5',  # ❌ no existe en BD
}

# DESPUÉS (CORRECTO)
{
    'name': 'dsh_reporteparosop5',  # nombre canónico (lowercase)
    'view_name': 'dsh_reporteparosOP5',  # nombre REAL en SQL (con OP mayúsculas)
}
```

**Aliases existentes** (ya estaban correctos):

- `DSH_REPORTEPAROSOP5` → `dsh_reporteparosop5`
- `dsh_reporteparosOP5` → `dsh_reporteparosop5`
- `dsh_reporteparosOp5` → `dsh_reporteparosop5`

---

### 3. `dsh_anexoventas`

**Estado en BD**: ⚠️ En desarrollo, actualmente con errores en consultas

```python
# ANTES (INCORRECTO)
{
    'name': 'dsh_AnexoVentas',  # ❌ nombre canónico con mayúsculas
    'view_name': 'dsh_AnexoVentas',
}

# DESPUÉS (CORRECTO)
{
    'name': 'dsh_anexoventas',  # nombre canónico (lowercase)
    'view_name': 'dsh_AnexoVentas',  # nombre REAL en SQL (con A y V mayúsculas)
}
```

**Aliases agregados**:

- `dsh_AnexoVentas` → `dsh_anexoventas`
- `dsh_ANEXOVENTAS` → `dsh_anexoventas`

**Nota**: Este endpoint aún requiere correcciones en la consulta SQL para funcionar correctamente.

---

## Arquitectura de Nombres

### Convención Establecida

```
┌─────────────────────────────────────────────────────────────┐
│  CAPA                │  FORMATO                │  EJEMPLO    │
├─────────────────────────────────────────────────────────────┤
│  SQL View (BD)       │  dsh_*  (case-sensitive)│ dsh_OP_...  │
│  Registry name       │  dsh_*  (lowercase)     │ dsh_op_...  │
│  Registry view_name  │  EXACTO como SQL        │ dsh_OP_...  │
│  Adapter method      │  IGUAL a registry name  │ dsh_op_...  │
│  Frontend calls      │  Cualquiera (via alias) │ DSH_OP_...  │
└─────────────────────────────────────────────────────────────┘
```

### Flujo de Resolución

```
Frontend Request: "dsh_OP_cumplida"
        ↓
Registry.resolve_endpoint() → "dsh_op_cumplida" (canónico)
        ↓
Registry.get_view_name() → "dsh_OP_cumplida" (nombre real en BD)
        ↓
iDempiere Query: SELECT * FROM dsh_OP_cumplida
```

---

## Archivos Modificados

### 1. `services/endpoints/registry.py`

**Cambios**:

- ✅ Corregido `dsh_visualiza_rcs_v12` (name + view_name)
- ✅ Corregido `dsh_reporteparosop5` (view_name)
- ✅ Corregido `dsh_anexoventas` (name + view_name)
- ✅ Agregado endpoint `dsh_reporte_ordenes_trabajo`
- ✅ Expandidos aliases (18 total)

**Total endpoints**: 18

### 2. `simulation/endpoints/dsh_adapters.py`

**Cambios**:

- ✅ Renombrado `dsh_visualizacion_recurso_actual_v12()` → `dsh_visualiza_rcs_v12()`
- ✅ Agregado `dsh_reporte_ordenes_trabajo()`

**Total métodos**: 18

---

## Validación

### Pruebas de Resolución

```python
from services.endpoints import registry

# Test 1: Resolución canónica
assert registry.resolve_endpoint('dsh_visualiza_rcs_v12') == 'dsh_visualiza_rcs_v12'

# Test 2: Resolución de alias (nombre largo)
assert registry.resolve_endpoint('dsh_visualizacion_recurso_actual_v12') == 'dsh_visualiza_rcs_v12'

# Test 3: Resolución case-insensitive
assert registry.resolve_endpoint('DSH_REPORTEPAROSOP5') == 'dsh_reporteparosop5'

# Test 4: Obtener nombre de vista real
assert registry.get_view_name('dsh_visualiza_rcs_v12') == 'dsh_visualiza_rcs_V12'
assert registry.get_view_name('dsh_reporteparosop5') == 'dsh_reporteparosOP5'
assert registry.get_view_name('dsh_anexoventas') == 'dsh_AnexoVentas'
```

### Pruebas de Adapter

```python
from simulation.endpoints.dsh_adapters import DshAdapters

# Test: Método existe y retorna datos
data = DshAdapters.dsh_visualiza_rcs_v12()
assert isinstance(data, list)
assert len(data) > 0
```

---

## Estado de Endpoints

| Endpoint | Vista SQL | Registry | Adapter | Estado |
|----------|-----------|----------|---------|--------|
| `dsh_visualiza_rcs_v12` | ✅ `dsh_visualiza_rcs_V12` | ✅ | ✅ | **FUNCIONAL** |
| `dsh_reporteparosop5` | ✅ `dsh_reporteparosOP5` | ✅ | ✅ | **FUNCIONAL** |
| `dsh_anexoventas` | ⚠️ `dsh_AnexoVentas` | ✅ | ✅ | **EN DESARROLLO** |
| `dsh_reporte_ordenes_trabajo` | ✅ | ✅ | ✅ | **NUEVO** |

---

## Próximos Pasos

### Para `dsh_anexoventas` (Prioridad ALTA)

1. **Revisar errores en consulta SQL** (línea 1519+)
   - Verificar JOINs
   - Verificar nombres de columnas
   - Verificar filtros WHERE

2. **Probar consulta directamente en PostgreSQL**

   ```sql
   SELECT * FROM adempiere.dsh_AnexoVentas LIMIT 10;
   ```

3. **Revisar logs de error** en iDempiere/Odoo

### Para Validación General

1. **Ejecutar script de validación**

   ```bash
   cd addons/production_dashboard_module_16
   python validate_endpoints.py
   ```

2. **Probar endpoints en frontend**
   - Verificar llamadas AJAX
   - Confirmar datos recibidos
   - Validar formato de respuesta

---

## Conclusión

✅ **Registry corregido** para reflejar nombres REALES de vistas SQL  
✅ **Adapters actualizados** para coincidir con registry  
✅ **Aliases expandidos** para máxima compatibilidad  
⚠️ **1 endpoint** (`dsh_anexoventas`) requiere corrección de consulta SQL

**Riesgo**: BAJO (aliases proveen compatibilidad retroactiva)

---

**Fin del Reporte**
