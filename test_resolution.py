#!/usr/bin/env python3
"""
Quick test script to verify endpoint resolution is working
"""

import sys
sys.path.insert(0, 'c:/Users/hsantander/OneDrive/odoo-16-env/addons/production_dashboard_module_16')

from services.endpoints import registry

print("=" * 80)
print("ENDPOINT RESOLUTION TEST")
print("=" * 80)
print()

# Test cases from the 4 critical issues
test_cases = [
    # Issue #1: Mixed case SQL view name
    ('dsh_visualizacion_recurso_actual_V12', 'dsh_visualiza_rcs_v12'),
    
    # Issue #2: Short name alias
    ('dsh_liberacion_mp_v4', 'dsh_liberacion_materia_prima_v4'),
    
    # Issue #3: Mixed case
    ('dsh_AnexoVentas', 'dsh_anexoventas'),
    ('dsh_ANEXOVENTAS', 'dsh_anexoventas'),
    
    # Issue #4: Mixed case financial
    ('dsh_Balance_Financiero_Margen_Operativo', 'dsh_balance_financiero_margen_operativo'),
    
    # Additional case variations
    ('dsh_OP_cumplida', 'dsh_op_cumplida'),
    ('DSH_REPORTEPAROSOP5', 'dsh_reporteparosop5'),
    
    # Canonical names (should resolve to themselves)
    ('dsh_rp_ordenesproduccion', 'dsh_rp_ordenesproduccion'),
    ('dsh_op_cumplida', 'dsh_op_cumplida'),
]

passed = 0
failed = 0

for test_input, expected in test_cases:
    try:
        result = registry.resolve_endpoint(test_input)
        if result == expected:
            print(f"✅ PASS: '{test_input}' → '{result}'")
            passed += 1
        else:
            print(f"❌ FAIL: '{test_input}' → '{result}' (expected '{expected}')")
            failed += 1
    except Exception as e:
        print(f"❌ ERROR: '{test_input}' → {str(e)}")
        failed += 1

print()
print("=" * 80)
print(f"RESULTS: {passed} passed, {failed} failed")
print("=" * 80)

sys.exit(0 if failed == 0 else 1)
