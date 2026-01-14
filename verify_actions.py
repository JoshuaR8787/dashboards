# Verify action types
actions = env['ir.actions.client'].search([('tag', 'like', 'dashboard_%')])
print("--- Action Verification ---")
for a in actions:
    print(f"Action: {a.name}, Type: {a.type}, XML ID: {a.get_external_id()}")
