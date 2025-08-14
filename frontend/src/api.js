// frontend/src/api.js

const API_BASE_URL = 'http://127.0.0.1:5000/api';

// Función para el registro de usuarios
export const registerUser = async (nombre_usuario, contraseña) => {
    const response = await fetch(`${API_BASE_URL}/usuarios/registro`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nombre_usuario, contraseña }),
    });
    return response.json();
};

// Función para el inicio de sesión
export const loginUser = async (nombre_usuario, contraseña) => {
    const response = await fetch(`${API_BASE_URL}/usuarios/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nombre_usuario, contraseña }),
    });
    return response.json();
};

// Función para obtener el calendario de la F1 (puntos extra)
export const getF1Calendar = async () => {
    const response = await fetch(`${API_BASE_URL}/calendario/f1`);
    return response.json();
};

// Función para obtener tus carreras personales
export const getMyRaces = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
        throw new Error('No hay token de autenticación');
    }
    const response = await fetch(`${API_BASE_URL}/calendario/mis-carreras`, {
        headers: {
            'x-access-token': token,
        },
    });
    return response.json();
};

// Función para crear una nueva carrera personal
export const createMyRace = async (carreraData) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/calendario/mis-carreras`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-access-token': token,
        },
        body: JSON.stringify(carreraData),
    });
    return response.json();
};

// **NUEVA FUNCIÓN:** Función para actualizar una carrera personal
export const updateMyRace = async (carreraId, carreraData) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/calendario/mis-carreras/${carreraId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'x-access-token': token,
        },
        body: JSON.stringify(carreraData),
    });
    return response.json();
};

// **NUEVA FUNCIÓN:** Función para eliminar una carrera personal
export const deleteMyRace = async (carreraId) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/calendario/mis-carreras/${carreraId}`, {
        method: 'DELETE',
        headers: {
            'x-access-token': token,
        },
    });
    return response.json();
};