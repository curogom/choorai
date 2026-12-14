checks = [503, 503, 503]
failures = 0
incident_open = False

def preview(state):
    for channel in ("Slack", "Email"):
        print(channel, state, "/ready")

for status in checks:
    if status == 200:
        failures = 0
        if incident_open:
            preview("RESOLVED")
            incident_open = False
    else:
        failures += 1
        if failures == 2 and not incident_open:
            preview("OPEN")
            incident_open = True
