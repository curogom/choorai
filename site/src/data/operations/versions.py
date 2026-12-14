version = 3
practice_store = {1: "retired", 2: "demo-only"}
allowed_versions = {2}

def read_version(number):
    if number not in allowed_versions:
        raise PermissionError
    return practice_store[number]

try:
    value = read_version(version)
    if not value:
        raise ValueError
except (PermissionError, KeyError, ValueError):
    print("BLOCKED version", version)
else:
    print("READY version", version)
