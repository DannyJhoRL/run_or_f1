// frontend/src/components/MyRacesForm.js

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createMyRace, updateMyRace, getMyRaces } from '../api';

function MyRacesForm() {
  const [nombre, setNombre] = useState('');
  const [distancia, setDistancia] = useState('');
  const [fecha, setFecha] = useState('');
  const [tiempo_terminado, setTiempoTerminado] = useState('');
  const navigate = useNavigate();
  const { id } = useParams(); // Obtenemos el ID de la URL

  useEffect(() => {
    // Si hay un ID en la URL, significa que estamos en modo edición
    if (id) {
      const fetchRace = async () => {
        try {
          const myRaces = await getMyRaces();
          const raceToEdit = myRaces.find(race => race.id === parseInt(id));
          if (raceToEdit) {
            setNombre(raceToEdit.nombre);
            setDistancia(raceToEdit.distancia);
            setFecha(raceToEdit.fecha);
            setTiempoTerminado(raceToEdit.tiempo_terminado);
          }
        } catch (error) {
          console.error('Error fetching race for editing:', error);
        }
      };
      fetchRace();
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const raceData = { nombre, distancia, fecha, tiempo_terminado };
      let response;
      if (id) {
        // Si hay ID, actualizamos la carrera
        response = await updateMyRace(id, raceData);
      } else {
        // Si no hay ID, creamos una nueva
        response = await createMyRace(raceData);
      }
      
      alert(response.message);
      if (response.message.includes('exitosa')) {
        navigate('/calendar');
      }
    } catch (error) {
      console.error('Error al guardar la carrera:', error);
      alert('Error al guardar la carrera. Por favor, revisa la consola.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-lg">
        <h2 className="text-2xl font-bold mb-6 text-center">{id ? 'Editar Carrera' : 'Registrar Nueva Carrera'}</h2>
        {/* ... (el resto del formulario es el mismo) ... */}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="nombre">
              Nombre de la Carrera
            </label>
            <input
              type="text"
              id="nombre"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="distancia">
              Distancia
            </label>
            <input
              type="text"
              id="distancia"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={distancia}
              onChange={(e) => setDistancia(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="fecha">
              Fecha
            </label>
            <input
              type="date"
              id="fecha"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="tiempo_terminado">
              Tiempo Terminado
            </label>
            <input
              type="text"
              id="tiempo_terminado"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={tiempo_terminado}
              onChange={(e) => setTiempoTerminado(e.target.value)}
              required
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              type="submit"
              className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            >
              {id ? 'Guardar Cambios' : 'Registrar Carrera'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/calendar')}
              className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MyRacesForm;