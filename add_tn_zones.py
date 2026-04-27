from SIH_db import app, db, Location

with app.app_context():
    zones = [
        ('Chennai Hub', 13.0827, 80.2707, 'Primary Chennai Operations'),
        ('Coimbatore Office', 11.0168, 76.9558, 'Manufacturing & Logistics Hub'),
        ('Madurai Branch', 9.9252, 78.1198, 'Southern Region Support'),
        ('Trichy Zone', 10.7905, 78.7047, 'Central Distribution Center')
    ]
    for name, lat, lon, desc in zones:
        if not Location.query.filter_by(name=name).first():
            loc = Location(name=name, latitude=lat, longitude=lon, description=desc)
            db.session.add(loc)
            print(f'Added {name}')
    db.session.commit()
