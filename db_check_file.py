import os

output_path = '/mnt/extra-addons/production_dashboard_module_16/db_check_output.txt'
with open(output_path, 'w') as f:
    f.write("--- DB Check Start ---\n")
    try:
        # Check module state
        module = env['ir.module.module'].search([('name', '=', 'production_dashboard_module_16')])
        f.write(f"Module State: {module.state}\n")

        # Check for the root menu
        menu = env['ir.ui.menu'].search([('name', '=', 'SISMODE Dashboards')])
        if not menu:
            menu = env['ir.ui.menu'].search([('name', '=', 'Dashboards Producción')])

        if menu:
            f.write(f"Root Menu Found: {menu.name} (ID: {menu.id}), Sequence: {menu.sequence}, Parent: {menu.parent_id.name if menu.parent_id else 'None'}\n")
            # Check children
            children = env['ir.ui.menu'].search([('parent_id', '=', menu.id)])
            f.write(f"Children count: {len(children)}\n")
            for child in children:
                f.write(f"  - {child.name} (Action: {child.action.name if child.action else 'None'})\n")
        else:
            f.write("Root Menu NOT FOUND\n")

        # Check for the action
        action = env['ir.actions.client'].search([('tag', '=', 'dashboard_management_action')])
        if action:
            f.write(f"Action Found: {action.name} (ID: {action.id}), Tag: {action.tag}\n")
        else:
            f.write("Action NOT FOUND\n")
    except Exception as e:
        f.write(f"ERROR: {str(e)}\n")
    f.write("--- DB Check End ---\n")
