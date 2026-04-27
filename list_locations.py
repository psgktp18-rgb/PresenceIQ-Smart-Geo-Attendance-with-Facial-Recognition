from SIH_db import app, db, Location

with app.app_context():
    locations = Location.query.all()
    for l in locations:
        print(f"Location: {l.name}")
