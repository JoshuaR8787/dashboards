# Check for client actions
actions = env['ir.actions.client'].search([('tag', 'like', 'dashboard_')])
print("--- Client Actions ---")
for a in actions:
    print(f"ID: {a.id}, Name: {a.name}, Tag: {a.tag}")

# Check for menu items
menus = env['ir.ui.menu'].search([('name', 'like', 'Dashboards Producción')])
print("\n--- Menu Items ---")
for m in menus:
    print(f"ID: {m.id}, Name: {m.name}, Parent: {m.parent_id.name if m.parent_id else 'None'}, Action: {m.action.name if m.action else 'None'}")

# Check for specific management action
mgmt_action = env['ir.actions.client'].search([('tag', '=', 'dashboard_management_action')])
print("\n--- Management Action ---")
if mgmt_action:
    print(f"Found: {mgmt_action.name} (ID: {mgmt_action.id})")
else:
    print("Management Action NOT FOUND")
