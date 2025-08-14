# backend/config.py

import os

class Config:
    # Cadena de conexión actualizada con tus credenciales
    SQLALCHEMY_DATABASE_URI = 'mysql+mysqlconnector://root:Lealinemilk00@localhost/run_or_f1'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Clave secreta para los tokens JWT, ¡cámbiala por una cadena más segura!
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'esta_es_una_clave_super_secreta_y_segura_para_el_proyecto'