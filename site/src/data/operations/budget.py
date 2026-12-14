budget = 1000
spent = 800
unit_cost = 10
jobs = 25

projected = spent + jobs * unit_cost
print(f"Projected: {projected} / {budget}")
if projected >= budget:
    print("PAUSE")
elif projected * 100 >= budget * 80:
    print("WARN")
else:
    print("OK")
