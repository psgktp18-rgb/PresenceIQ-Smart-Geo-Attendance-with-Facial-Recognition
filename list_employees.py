from SIH_db import app, db, Employee

with app.app_context():
    employees = Employee.query.all()
    for e in employees:
        print(f"ID: {e.id}, Username: {e.username}")
