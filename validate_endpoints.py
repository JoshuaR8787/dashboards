#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SISMODE Production Dashboard — Endpoint Consistency Validator
Validates consistency between SQL views, registry.py, and dsh_adapters.py

Usage:
    python validate_endpoints.py

Exit codes:
    0 - All validations passed
    1 - Validation errors found
"""

import sys
import re
from pathlib import Path

# Paths
BASE_DIR = Path(__file__).parent
SQL_FILE = BASE_DIR / "services" / "endpoints" / "sismode_views_dashboard_reportes_20260107.sql"
REGISTRY_FILE = BASE_DIR / "services" / "endpoints" / "registry.py"
ADAPTER_FILE = BASE_DIR / "simulation" / "endpoints" / "dsh_adapters.py"

# Validation results
errors = []
warnings = []
info = []


def extract_sql_views(sql_file):
    """Extract all dsh_* view names from SQL file."""
    views = set()
    with open(sql_file, 'r', encoding='utf-8') as f:
        content = f.read()
        # Match CREATE OR REPLACE VIEW adempiere.dsh_*
        pattern = r'CREATE\s+OR\s+REPLACE\s+VIEW\s+adempiere\.(dsh_\w+)'
        matches = re.findall(pattern, content, re.IGNORECASE)
        for match in matches:
            views.add(match.lower())  # Normalize to lowercase
    return views


def extract_registry_endpoints(registry_file):
    """Extract all endpoint names from registry.py."""
    endpoints = set()
    view_names = {}
    with open(registry_file, 'r', encoding='utf-8') as f:
        content = f.read()
        # Match 'name': 'dsh_*'
        pattern = r"'name':\s*'(dsh_\w+)'"
        matches = re.findall(pattern, content)
        for match in matches:
            endpoints.add(match.lower())
        
        # Match 'view_name': 'dsh_*'
        pattern = r"'view_name':\s*'(dsh_\w+)'"
        view_matches = re.findall(pattern, content)
        for i, match in enumerate(matches):
            if i < len(view_matches):
                view_names[match.lower()] = view_matches[i].lower()
    
    return endpoints, view_names


def extract_adapter_methods(adapter_file):
    """Extract all dsh_* method names from dsh_adapters.py."""
    methods = set()
    with open(adapter_file, 'r', encoding='utf-8') as f:
        content = f.read()
        # Match def dsh_*(
        pattern = r'def\s+(dsh_\w+)\s*\('
        matches = re.findall(pattern, content)
        for match in matches:
            methods.add(match.lower())
    return methods


def extract_aliases(registry_file):
    """Extract all aliases from registry.py."""
    aliases = {}
    with open(registry_file, 'r', encoding='utf-8') as f:
        content = f.read()
        # Extract ALIASES dict
        alias_pattern = r"ALIASES\s*=\s*\{([^}]+)\}"
        alias_match = re.search(alias_pattern, content, re.DOTALL)
        if alias_match:
            alias_content = alias_match.group(1)
            # Match 'alias': 'canonical'
            pattern = r"'([^']+)':\s*'([^']+)'"
            matches = re.findall(pattern, alias_content)
            for alias, canonical in matches:
                aliases[alias.lower()] = canonical.lower()
    return aliases


def validate_case_sensitivity(sql_file):
    """Check for case inconsistencies in SQL view names."""
    with open(sql_file, 'r', encoding='utf-8') as f:
        content = f.read()
        # Find all CREATE VIEW statements
        pattern = r'CREATE\s+OR\s+REPLACE\s+VIEW\s+adempiere\.(dsh_\w+)'
        matches = re.findall(pattern, content, re.IGNORECASE)
        for match in matches:
            if match != match.lower():
                errors.append(f"SQL view '{match}' uses mixed case (should be all lowercase)")


def main():
    print("=" * 80)
    print("SISMODE Endpoint Consistency Validator")
    print("=" * 80)
    print()
    
    # Extract data
    print("📂 Extracting endpoint definitions...")
    sql_views = extract_sql_views(SQL_FILE)
    registry_endpoints, view_names = extract_registry_endpoints(REGISTRY_FILE)
    adapter_methods = extract_adapter_methods(ADAPTER_FILE)
    aliases = extract_aliases(REGISTRY_FILE)
    
    print(f"   SQL views found: {len(sql_views)}")
    print(f"   Registry endpoints: {len(registry_endpoints)}")
    print(f"   Adapter methods: {len(adapter_methods)}")
    print(f"   Aliases defined: {len(aliases)}")
    print()
    
    # Validation 1: Case sensitivity
    print("🔍 Checking SQL view case sensitivity...")
    validate_case_sensitivity(SQL_FILE)
    
    # Validation 2: Registry vs SQL
    print("🔍 Checking registry vs SQL views...")
    for endpoint in registry_endpoints:
        view_name = view_names.get(endpoint, endpoint)
        if view_name not in sql_views:
            # Check if it's an alias
            if endpoint not in aliases.values():
                errors.append(f"Registry endpoint '{endpoint}' expects view '{view_name}' but view not found in SQL")
    
    # Validation 3: SQL vs Registry
    print("🔍 Checking SQL views vs registry...")
    for view in sql_views:
        if view not in view_names.values():
            # Check if there's an alias
            found = False
            for endpoint, view_name in view_names.items():
                if view_name == view:
                    found = True
                    break
            if not found:
                warnings.append(f"SQL view '{view}' not registered in registry.py")
    
    # Validation 4: Registry vs Adapters
    print("🔍 Checking registry vs adapters...")
    for endpoint in registry_endpoints:
        if endpoint not in adapter_methods:
            errors.append(f"Registry endpoint '{endpoint}' has no matching adapter method")
    
    # Validation 5: Adapters vs Registry
    print("🔍 Checking adapters vs registry...")
    for method in adapter_methods:
        if method not in registry_endpoints:
            warnings.append(f"Adapter method '{method}' not registered in registry.py")
    
    # Validation 6: Alias resolution
    print("🔍 Checking alias resolution...")
    for alias, canonical in aliases.items():
        if canonical not in registry_endpoints:
            errors.append(f"Alias '{alias}' points to '{canonical}' which is not in registry")
    
    # Print results
    print()
    print("=" * 80)
    print("VALIDATION RESULTS")
    print("=" * 80)
    print()
    
    if errors:
        print(f"❌ ERRORS ({len(errors)}):")
        for error in errors:
            print(f"   • {error}")
        print()
    
    if warnings:
        print(f"⚠️  WARNINGS ({len(warnings)}):")
        for warning in warnings:
            print(f"   • {warning}")
        print()
    
    if info:
        print(f"ℹ️  INFO ({len(info)}):")
        for i in info:
            print(f"   • {i}")
        print()
    
    if not errors and not warnings:
        print("✅ All validations passed!")
        print()
        return 0
    elif errors:
        print(f"❌ Validation failed with {len(errors)} error(s) and {len(warnings)} warning(s)")
        print()
        return 1
    else:
        print(f"⚠️  Validation passed with {len(warnings)} warning(s)")
        print()
        return 0


if __name__ == "__main__":
    sys.exit(main())
