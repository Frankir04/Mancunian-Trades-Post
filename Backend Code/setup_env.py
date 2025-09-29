import os
import secrets
from base64 import b64encode

def generate_secure_key(bits=256):
    return b64encode(secrets.token_bytes(bits // 8)).decode('utf-8')

# Generate secure keys
env_vars = {
    'JWT_SECRET_KEY': generate_secure_key(),
    'SECURITY_KEY': generate_secure_key(),
    'ENCRYPTION_KEY': generate_secure_key(256),  # 256 bits for AES-256
}

# Read existing .env file
env_path = '.env'
with open(env_path, 'r') as f:
    lines = f.readlines()

# Update or add new environment variables
new_lines = []
existing_keys = set()

for line in lines:
    if line.strip() and not line.startswith('#'):
        key = line.split('=')[0].strip()
        if key in env_vars:
            new_lines.append(f'{key}="{env_vars[key]}"\n')
            existing_keys.add(key)
        else:
            new_lines.append(line)
    else:
        new_lines.append(line)

# Add any missing variables
for key, value in env_vars.items():
    if key not in existing_keys:
        new_lines.append(f'{key}="{value}"\n')

# Write back to .env file
with open(env_path, 'w') as f:
    f.writelines(new_lines)

print("Environment variables updated successfully!")