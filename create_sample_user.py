from SIH_db import app, db, Employee
from werkzeug.security import generate_password_hash

with app.app_context():
    staff = Employee.query.filter_by(username='staff').first()
    if not staff:
        new_staff = Employee(
            id=999, 
            name='Sample Staff', 
            position='Staff', 
            loc_name='office', 
            username='staff', 
            password=generate_password_hash('staff123'), 
            hrs_worked=0.0
        )
        db.session.add(new_staff)
        db.session.commit()
        print('Sample staff account created.')
    else:
        print('Staff account already exists.')
