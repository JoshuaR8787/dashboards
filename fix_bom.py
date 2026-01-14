import os

path = 'static/src/scss/dashboard_styles.scss'
with open(path, 'rb') as f:
    content = f.read()

# Remove UTF-8 BOM if present
if content.startswith(b'\xef\xbb\xbf'):
    content = content[3:]

# Also check for other BOMs just in case
if content.startswith(b'\xff\xfe') or content.startswith(b'\xfe\xff'):
    content = content[2:]

with open(path, 'wb') as f:
    f.write(content)

print("BOM removed successfully (if it was present).")
