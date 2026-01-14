# Uninstall the module
module = env['ir.module.module'].search([('name', '=', 'production_dashboard_module_16')])
if module:
    print(f"Uninstalling module {module.name}...")
    module.button_immediate_uninstall()
    env.cr.commit()
    print("Uninstallation complete.")
else:
    print("Module not found for uninstallation.")

# Reinstall the module
module = env['ir.module.module'].search([('name', '=', 'production_dashboard_module_16')])
if module:
    print(f"Installing module {module.name}...")
    module.button_immediate_install()
    env.cr.commit()
    print("Installation complete.")
else:
    print("Module not found for installation.")
