# Check module state
module = env['ir.module.module'].search([('name', '=', 'production_dashboard_module_16')])
print(f"--- Module State: {module.state} ---")

# Check for the root menu
menu = env['ir.ui.menu'].search([('name', '=', 'SISMODE Dashboards')])
if not menu:
    menu = env['ir.ui.menu'].search([('name', '=', 'Dashboards Producción')])

if menu:
    print(f"Root Menu Found: {menu.name} (ID: {menu.id}), Sequence: {menu.sequence}, Parent: {menu.parent_id.name if menu.parent_id else 'None'}")
    # Check children
    children = env['ir.ui.menu'].search([('parent_id', '=', menu.id)])
    print(f"Children count: {len(children)}")
    for child in children:
        print(f"  - {child.name} (Action: {child.action.name if child.action else 'None'})")
else:
    print("Root Menu NOT FOUND")

# Check for the action
action = env['ir.actions.client'].search([('tag', '=', 'dashboard_management_action')])
if action:
    print(f"Action Found: {action.name} (ID: {action.id}), Tag: {action.tag}")
else:
    print("Action NOT FOUND")

# Check for any menu with 'Dashboard' in the name
all_dash_menus = env['ir.ui.menu'].search([('name', 'ilike', 'Dashboard')])
print("\n--- All Dashboard Menus ---")
for m in all_dash_menus:
    print(f"ID: {m.id}, Name: {m.name}, Parent: {m.parent_id.name if m.parent_id else 'None'}")
