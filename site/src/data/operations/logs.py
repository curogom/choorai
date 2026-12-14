import json

db_ready = False
requests = [
    ("req-01", "/health", 200),
    ("req-02", "/notes", 200 if db_ready else 503),
]

errors = []
for request_id, route, status in requests:
    if status >= 500:
        errors.append(json.dumps({
            "request_id": request_id,
            "route": route,
            "status": status,
            "severity": "ERROR",
        }))

print("\n".join(errors) or "No server errors")
