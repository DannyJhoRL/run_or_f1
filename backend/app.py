import json
import os
import sys
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import create_access_token, JWTManager, jwt_required, get_jwt_identity
import datetime
from flask_sqlalchemy import SQLAlchemy

# --- Configuración de la aplicación y la base de datos ---
app = Flask(__name__)
# Habilita CORS para todas las rutas y orígenes
CORS(app)

# Configuración de JWT
app.config['JWT_SECRET_KEY'] = 'super-secreto-no-usar-en-produccion'
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = datetime.timedelta(days=1)
jwt = JWTManager(app)

# Configuración de la base de datos SQLite
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# Definición de los modelos de la base de datos
class User(db.Model):
    """Modelo para la tabla de usuarios."""
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password = db.Column(db.String(120), nullable=False)
    # Relación con el modelo Race
    races = db.relationship('Race', backref='owner', lazy=True)

class Race(db.Model):
    """Modelo para la tabla de carreras personales de running."""
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(100), nullable=False)
    fecha = db.Column(db.String(10), nullable=False) # Guardamos la fecha como string YYYY-MM-DD
    distancia = db.Column(db.Float, nullable=False)
    tiempo_terminado = db.Column(db.String(20), nullable=False)
    # Clave foránea para relacionar cada carrera con un usuario
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)

def init_db():
    """Crea la base de datos y las tablas si no existen, y añade un usuario de ejemplo."""
    with app.app_context():
        # Crea todas las tablas definidas en los modelos
        db.create_all()
        print("INFO: Base de datos y tablas inicializadas.")
        
        # Verificar si el usuario de ejemplo ya existe antes de crearlo
        if not User.query.filter_by(username='testuser').first():
            test_user = User(username='testuser', password='password123')
            db.session.add(test_user)
            db.session.commit()
            print("INFO: Usuario de ejemplo 'testuser' creado.")
            # Añadir carreras de ejemplo si el usuario no tiene ninguna
            test_races = [
                Race(nombre="Maratón de la Ciudad", fecha="2025-05-15", distancia=42.2, tiempo_terminado="3:45:00", owner=test_user),
                Race(nombre="Media Maratón Costa", fecha="2025-09-20", distancia=21.1, tiempo_terminado="1:35:00", owner=test_user)
            ]
            db.session.add_all(test_races)
            db.session.commit()
            print("INFO: Carreras de ejemplo para 'testuser' creadas.")
        
        # Carreras de F1 (fuente de datos externa simulada)
        if not hasattr(app, 'carreras_f1'):
            app.carreras_f1 = [
                {"nombre_gp": "Gran Premio de Australia", "circuito": "Albert Park Circuit", "fecha": "2025-03-16"},
                {"nombre_gp": "Gran Premio de China", "circuito": "Shanghai International Circuit", "fecha": "2025-03-23"},
                {"nombre_gp": "Gran Premio de Japón", "circuito": "Suzuka International Racing Course", "fecha": "2025-04-06"},
                {"nombre_gp": "Gran Premio de Baréin", "circuito": "Bahrain International Circuit", "fecha": "2025-04-13"},
                {"nombre_gp": "Gran Premio de Arabia Saudita", "circuito": "Jeddah Corniche Circuit", "fecha": "2025-04-20"},
                {"nombre_gp": "Gran Premio de Miami", "circuito": "Miami International Autodrome", "fecha": "2025-05-04"},
                {"nombre_gp": "Gran Premio de Emilia-Romaña", "circuito": "Autodromo Internazionale Enzo e Dino Ferrari", "fecha": "2025-05-18"},
                {"nombre_gp": "Gran Premio de Mónaco", "circuito": "Circuit de Monaco", "fecha": "2025-05-25"},
                {"nombre_gp": "Gran Premio de España", "circuito": "Circuit de Barcelona-Catalunya", "fecha": "2025-06-01"},
                {"nombre_gp": "Gran Premio de Canadá", "circuito": "Circuit Gilles Villeneuve", "fecha": "2025-06-15"},
                {"nombre_gp": "Gran Premio de Austria", "circuito": "Red Bull Ring", "fecha": "2025-06-29"},
                {"nombre_gp": "Gran Premio de Gran Bretaña", "circuito": "Silverstone Circuit", "fecha": "2025-07-06"},
                {"nombre_gp": "Gran Premio de Bélgica", "circuito": "Circuit de Spa-Francorchamps", "fecha": "2025-07-27"},
                {"nombre_gp": "Gran Premio de Hungría", "circuito": "Hungaroring", "fecha": "2025-08-03"},
                {"nombre_gp": "Gran Premio de los Países Bajos", "circuito": "Circuit Zandvoort", "fecha": "2025-08-31"},
                {"nombre_gp": "Gran Premio de Italia", "circuito": "Autodromo Nazionale Monza", "fecha": "2025-09-07"},
                {"nombre_gp": "Gran Premio de Azerbaiyán", "circuito": "Baku City Circuit", "fecha": "2025-09-21"},
                {"nombre_gp": "Gran Premio de Singapur", "circuito": "Marina Bay Street Circuit", "fecha": "2025-10-05"},
                {"nombre_gp": "Gran Premio de Estados Unidos", "circuito": "Circuit of The Americas", "fecha": "2025-10-19"},
                {"nombre_gp": "Gran Premio de la Ciudad de México", "circuito": "Autódromo Hermanos Rodríguez", "fecha": "2025-10-26"},
                {"nombre_gp": "Gran Premio de São Paulo", "circuito": "Autódromo José Carlos Pace", "fecha": "2025-11-09"},
                {"nombre_gp": "Gran Premio de Las Vegas", "circuito": "Las Vegas Strip Circuit", "fecha": "2025-11-22"},
                {"nombre_gp": "Gran Premio de Catar", "circuito": "Lusail International Circuit", "fecha": "2025-11-30"},
                {"nombre_gp": "Gran Premio de Abu Dabi", "circuito": "Yas Marina Circuit", "fecha": "2025-12-07"},
            ]

# --- Rutas de la API ---
@app.route('/api/register', methods=['POST'])
def register():
    """Ruta para registrar un nuevo usuario."""
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({"message": "Faltan datos de usuario"}), 400

    existing_user = User.query.filter_by(username=username).first()
    if existing_user:
        return jsonify({"message": "El usuario ya existe"}), 409

    new_user = User(username=username, password=password)
    db.session.add(new_user)
    db.session.commit()
    return jsonify({"message": "Usuario registrado con éxito"}), 201

@app.route('/api/login', methods=['POST'])
def login():
    """Ruta para iniciar sesión."""
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    user = User.query.filter_by(username=username, password=password).first()
    if user:
        access_token = create_access_token(identity=user.username)
        return jsonify(access_token=access_token), 200
    else:
        return jsonify({"message": "Nombre de usuario o contraseña incorrectos"}), 401

@app.route('/api/calendario/f1_all', methods=['GET'])
def get_f1_races():
    """Ruta para obtener todas las carreras de F1."""
    return jsonify(app.carreras_f1)

@app.route('/api/calendario/mis-carreras', methods=['GET'])
@jwt_required()
def get_my_races():
    """Ruta protegida para obtener las carreras personales del usuario actual."""
    current_username = get_jwt_identity()
    user = User.query.filter_by(username=current_username).first()
    if not user:
        return jsonify({"message": "Usuario no encontrado"}), 404

    user_races = Race.query.filter_by(user_id=user.id).all()
    
    # Formatear la salida para el frontend
    races_list = [
        {"nombre": race.nombre, "fecha": race.fecha, "distancia": race.distancia, "tiempo_terminado": race.tiempo_terminado}
        for race in user_races
    ]
    return jsonify(races_list)

@app.route('/api/calendario/add-carrera', methods=['POST'])
@jwt_required()
def add_my_race():
    """Ruta protegida para añadir una nueva carrera personal."""
    current_username = get_jwt_identity()
    user = User.query.filter_by(username=current_username).first()
    if not user:
        return jsonify({"message": "Usuario no encontrado"}), 404

    data = request.get_json()
    new_race = Race(
        nombre=data.get('nombre'),
        fecha=data.get('fecha'),
        distancia=data.get('distancia'),
        tiempo_terminado=data.get('tiempo_terminado'),
        owner=user
    )
    
    db.session.add(new_race)
    db.session.commit()
    
    print(f"INFO: Carrera '{new_race.nombre}' añadida a la base de datos para el usuario '{user.username}'.")
    return jsonify({"message": "Carrera añadida exitosamente"}), 201

if __name__ == '__main__':
    # Inicializa la base de datos antes de arrancar la aplicación
    init_db()
    app.run(debug=True)