from SIH_db import app, db, LogInOut

with app.app_context():
    logs = LogInOut.query.filter_by(id=711).all()
    for log in logs:
        print(f"sno={log.sno}, dist={log.dist}, time={log.time!r}, type={type(log.time).__name__}, status={log.status!r}, type_status={type(log.status).__name__}")
