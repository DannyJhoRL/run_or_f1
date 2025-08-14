# backend/models.py

from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import create_engine

db = SQLAlchemy()

# Modelo de Usuario
class Usuario(db.Model):
    __tablename__ = 'usuarios'
    id = db.Column(db.Integer, primary_key=True)
    nombre_usuario = db.Column(db.String(80), unique=True, nullable=False)
    contraseña = db.Column(db.String(120), nullable=False)

# Modelo para las carreras de la F1
class CarreraF1(db.Model):
    __tablename__ = 'carreras_f1'
    id = db.Column(db.Integer, primary_key=True)
    nombre_gp = db.Column(db.String(100), nullable=False)
    circuito = db.Column(db.String(100), nullable=False)
    fecha = db.Column(db.Date, nullable=False)

# Modelo para las carreras personales de los usuarios
class CarreraPersonal(db.Model):
    __tablename__ = 'carreras_personales'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(100), nullable=False)
    distancia = db.Column(db.String(50), nullable=False)
    fecha = db.Column(db.Date, nullable=False)
    tiempo_terminado = db.Column(db.String(50), nullable=False)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'), nullable=False)