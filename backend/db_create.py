# backend/db_create.py

from app import create_app, db
from models import Usuario, CarreraF1, MiCarrera

app = create_app()
with app.app_context():
    db.create_all()
    print("Tablas creadas en la base de datos 'run_or_f1'.")