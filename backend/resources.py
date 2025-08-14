# backend/resources.py

from flask import request
from flask_restful import Resource
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import jwt
from functools import wraps
from models import db, Usuario, CarreraF1, CarreraPersonal
import requests
import os

# Clave secreta para JWT
SECRET_KEY = os.environ.get('SECRET_KEY') or 'your-secret-key'
F1_API_KEY = os.environ.get('F1_API_KEY')

# Decorador para proteger rutas con JWT (Corregido)
def token_required(f):
    @wraps(f)
    def decorated(self, *args, **kwargs):
        token = None
        if 'x-access-token' in request.headers:
            token = request.headers['x-access-token']

        if not token:
            return {'message': 'Token de autenticación faltante'}, 401

        try:
            data = jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
            current_user = Usuario.query.filter_by(id=data['user_id']).first()
        except:
            return {'message': 'Token de autenticación inválido o expirado'}, 401

        return f(self, current_user, *args, **kwargs)
    return decorated

# Recurso para el registro de usuarios
class UsuarioRegistro(Resource):
    def post(self):
        data = request.get_json()
        nombre_usuario = data.get('nombre_usuario')
        contraseña = data.get('contraseña')

        if not nombre_usuario or not contraseña:
            return {'message': 'Nombre de usuario y contraseña son obligatorios'}, 400

        if Usuario.query.filter_by(nombre_usuario=nombre_usuario).first():
            return {'message': 'El nombre de usuario ya existe'}, 409

        hashed_password = generate_password_hash(contraseña, method='pbkdf2:sha256')
        nuevo_usuario = Usuario(nombre_usuario=nombre_usuario, contraseña=hashed_password)
        db.session.add(nuevo_usuario)
        db.session.commit()
        return {'message': 'Usuario registrado exitosamente'}, 201

# Recurso para el inicio de sesión
class UsuarioLogin(Resource):
    def post(self):
        data = request.get_json()
        nombre_usuario = data.get('nombre_usuario')
        contraseña = data.get('contraseña')
        
        user = Usuario.query.filter_by(nombre_usuario=nombre_usuario).first()
        if not user or not check_password_hash(user.contraseña, contraseña):
            return {'message': 'Credenciales inválidas'}, 401

        token = jwt.encode({
            'user_id': user.id,
            'exp': datetime.utcnow() + timedelta(minutes=30)
        }, SECRET_KEY, algorithm='HS256')
        
        return {'message': 'Inicio de sesión exitoso', 'token': token}, 200

# Recurso para obtener y guardar el calendario de F1 (actualizado)
class CalendarioF1(Resource):
    def get(self):
        if not F1_API_KEY:
            return {'message': 'La clave de API F1 no está configurada'}, 500

        headers = {
            'x-rapidapi-key': F1_API_KEY,
            'x-rapidapi-host': 'v1.formula-1.api-sports.io'
        }
        
        try:
            # Lógica para obtener el calendario de la nueva API
            response = requests.get('https://v1.formula-1.api-sports.io/races?season=2024', headers=headers)
            response.raise_for_status() # Lanza un error si la petición falla
            data = response.json()
            carreras = data['response']

            for carrera in carreras:
                nombre_gp = carrera['competition']['name']
                circuito = carrera['circuit']['name']
                fecha_str = carrera['date']
                
                fecha = datetime.strptime(fecha_str, '%Y-%m-%dT%H:%M:%S+00:00').date()
                
                # Revisa si la carrera ya existe en la base de datos para no duplicar
                if not CarreraF1.query.filter_by(nombre_gp=nombre_gp, fecha=fecha).first():
                    nueva_carrera = CarreraF1(
                        nombre_gp=nombre_gp,
                        circuito=circuito,
                        fecha=fecha
                    )
                    db.session.add(nueva_carrera)
            
            db.session.commit()
            return {'message': 'Calendario de F1 actualizado exitosamente'}, 200
        except requests.exceptions.RequestException as e:
            return {'message': f'Error en la conexión a la API de F1: {str(e)}'}, 500
        except Exception as e:
            db.session.rollback()
            return {'message': f'Error al procesar el calendario de F1: {str(e)}'}, 500

# Recurso para obtener todas las carreras de F1 de la base de datos
class F1All(Resource):
    def get(self):
        carreras = CarreraF1.query.all()
        lista_carreras = [{'id': c.id, 'nombre_gp': c.nombre_gp, 'circuito': c.circuito, 'fecha': str(c.fecha)} for c in carreras]
        return lista_carreras, 200

# Recurso para tus carreras personales (CRUD)
class MisCarreras(Resource):
    @token_required
    def get(self, current_user):
        carreras = CarreraPersonal.query.filter_by(usuario_id=current_user.id).all()
        lista_carreras = [{
            'id': c.id,
            'nombre': c.nombre,
            'distancia': c.distancia,
            'fecha': str(c.fecha),
            'tiempo_terminado': c.tiempo_terminado
        } for c in carreras]
        return lista_carreras, 200

    @token_required
    def post(self, current_user):
        data = request.get_json()
        nombre = data.get('nombre')
        distancia = data.get('distancia')
        fecha_str = data.get('fecha')
        tiempo_terminado = data.get('tiempo_terminado')

        if not nombre or not distancia or not fecha_str or not tiempo_terminado:
            return {'message': 'Todos los campos son obligatorios'}, 400

        try:
            fecha = datetime.strptime(fecha_str, '%Y-%m-%d').date()
            nueva_carrera = CarreraPersonal(
                nombre=nombre,
                distancia=distancia,
                fecha=fecha,
                tiempo_terminado=tiempo_terminado,
                usuario_id=current_user.id
            )
            db.session.add(nueva_carrera)
            db.session.commit()
            return {'message': 'Carrera personal registrada exitosamente'}, 201
        except ValueError:
            return {'message': 'Formato de fecha inválido. Usa YYYY-MM-DD'}, 400
    
    @token_required
    def put(self, current_user, carrera_id):
        data = request.get_json()
        carrera = CarreraPersonal.query.filter_by(id=carrera_id, usuario_id=current_user.id).first()
        
        if not carrera:
            return {'message': 'Carrera no encontrada o no tienes permisos'}, 404

        try:
            carrera.nombre = data.get('nombre', carrera.nombre)
            carrera.distancia = data.get('distancia', carrera.distancia)
            carrera.fecha = datetime.strptime(data.get('fecha', str(carrera.fecha)), '%Y-%m-%d').date()
            carrera.tiempo_terminado = data.get('tiempo_terminado', carrera.tiempo_terminado)
            db.session.commit()
            return {'message': 'Carrera personal actualizada exitosamente'}, 200
        except ValueError:
            return {'message': 'Formato de fecha inválido. Usa YYYY-MM-DD'}, 400
            
    @token_required
    def delete(self, current_user, carrera_id):
        carrera = CarreraPersonal.query.filter_by(id=carrera_id, usuario_id=current_user.id).first()
        
        if not carrera:
            return {'message': 'Carrera no encontrada o no tienes permisos'}, 404
            
        db.session.delete(carrera)
        db.session.commit()
        return {'message': 'Carrera personal eliminada exitosamente'}, 200