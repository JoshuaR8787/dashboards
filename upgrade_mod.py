# Upgrade the module
module = env['ir.module.module'].search([('name', '=', 'production_dashboard_module_16')])
if module:
    print(f"Upgrading module {module.name}...")
    module.button_immediate_upgrade()
    env.cr.commit()
    print("Upgrade complete.")
else:
    print("Module not found.")
