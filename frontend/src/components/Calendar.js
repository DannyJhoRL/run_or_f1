// frontend/src/components/Calendar.js

import React, { useState, useEffect } from 'react';
import { getMyRaces, getF1Calendar, deleteMyRace } from '../api';
import { Link, useNavigate } from 'react-router-dom';

function Calendar() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        // Primero obtenemos el calendario de la F1 para poblar la base de datos
        await getF1Calendar();
        
        // Luego obtenemos las carreras de F1 y las carreras personales
        const [f1Response, myRacesResponse] = await Promise.all([
          fetch('http://127.0.0.1:5000/api/calendario/f1_all').then(res => res.json()), // Nueva API para obtener todas las carreras de F1
          getMyRaces()
        ]);

        // Combinamos y formateamos los eventos
        const combinedEvents = [
          ...f1Response.map(event => ({
            ...event,
            type: 'F1',
            isMine: false,
            date: new Date(event.fecha)
          })),
          ...myRacesResponse.map(event => ({
            ...event,
            type: 'Running',
            isMine: true,
            date: new Date(event.fecha)
          }))
        ];

        // Ordenamos los eventos por fecha
        combinedEvents.sort((a, b) => a.date - b.date);

        setEvents(combinedEvents);
      } catch (error) {
        console.error('Error fetching events:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const handleDelete = async (eventId) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta carrera?')) {
      try {
        const response = await deleteMyRace(eventId);
        alert(response.message);
        // Filtramos la lista de eventos para eliminar el que se borró
        setEvents(events.filter(event => event.id !== eventId));
      } catch (error) {
        alert('Error al eliminar la carrera.');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl font-bold">Cargando calendario...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Calendario de Eventos</h2>
        <Link 
          to="/my-races/add" 
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Agregar Carrera
        </Link>
      </div>
      
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full leading-normal">
          <thead>
            <tr>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Evento
              </th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Fecha
              </th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Tipo
              </th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {events.length > 0 ? (
              events.map((event) => (
                <tr key={`${event.type}-${event.id}`} className="hover:bg-gray-50">
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    {event.type === 'F1' ? event.nombre_gp : event.nombre}
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    {new Date(event.date).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${event.type === 'F1' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                      {event.type}
                    </span>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    {event.isMine && (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => navigate(`/my-races/edit/${event.id}`)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(event.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Eliminar
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center py-4 text-gray-500">
                  No hay eventos de F1 o carreras personales registrados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Calendar;