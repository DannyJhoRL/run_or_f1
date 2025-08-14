import React, { useState, useEffect } from 'react';

// Se utiliza un enfoque de un solo archivo para evitar errores de ruta de importación.
// Todos los componentes ahora están definidos dentro de App.js.

// Componente para la página de Login
const Login = ({ onLogin, setCurrentPage }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await fetch('http://127.0.0.1:5000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('token', data.access_token); // Almacena el token de acceso
        onLogin(); // Llama a la función onLogin de App para actualizar el estado
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Error al iniciar sesión');
      }
    } catch (err) {
      setError('Error de red. Inténtalo de nuevo.');
    }
  };

  return (
    <div className="max-w-md mx-auto p-8 mt-12 bg-white rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Iniciar Sesión</h2>
      <form onSubmit={handleLogin}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="username">
            Usuario
          </label>
          <input
            className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="username"
            type="text"
            placeholder="Usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
            Contraseña
          </label>
          <input
            className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
            id="password"
            type="password"
            placeholder="******************"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && <p className="text-red-500 text-xs italic mb-4 text-center">{error}</p>}
        <div className="flex items-center justify-between">
          <button
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg focus:outline-none focus:shadow-outline"
            type="submit"
          >
            Iniciar Sesión
          </button>
          <span className="inline-block align-baseline font-bold text-sm text-blue-500 hover:text-blue-800 cursor-pointer" onClick={() => setCurrentPage('register')}>
            Registrarse
          </span>
        </div>
      </form>
    </div>
  );
};

// Componente para la página de Registro
const Register = ({ setCurrentPage }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const response = await fetch('http://127.0.0.1:5000/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        setSuccess('Usuario registrado exitosamente. Por favor, inicia sesión.');
        setUsername('');
        setPassword('');
        setTimeout(() => setCurrentPage('login'), 2000);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Error al registrar usuario');
      }
    } catch (err) {
      setError('Error de red. Inténtalo de nuevo.');
    }
  };

  return (
    <div className="max-w-md mx-auto p-8 mt-12 bg-white rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Registro</h2>
      <form onSubmit={handleRegister}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="username">
            Usuario
          </label>
          <input
            className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="username"
            type="text"
            placeholder="Usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
            Contraseña
          </label>
          <input
            className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
            id="password"
            type="password"
            placeholder="******************"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && <p className="text-red-500 text-xs italic mb-4 text-center">{error}</p>}
        {success && <p className="text-green-500 text-xs italic mb-4 text-center">{success}</p>}
        <div className="flex items-center justify-between">
          <button
            className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg focus:outline-none focus:shadow-outline"
            type="submit"
          >
            Registrarse
          </button>
          <span className="inline-block align-baseline font-bold text-sm text-blue-500 hover:text-blue-800 cursor-pointer" onClick={() => setCurrentPage('login')}>
            Iniciar Sesión
          </span>
        </div>
      </form>
    </div>
  );
};

// Componente para el Calendario
const Calendar = ({ handleLogout, setCurrentPage }) => {
  const [combinedEvents, setCombinedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError(null);

        // Obtener carreras de F1
        const f1Response = await fetch('http://127.0.0.1:5000/api/calendario/f1_all');
        const f1Data = await f1Response.json();
        const formattedF1Races = f1Data.map(race => ({
          ...race,
          type: 'F1',
          date: new Date(race.fecha),
          displayDate: race.fecha,
        }));

        // Obtener mis carreras personales (solo si está autenticado)
        const token = localStorage.getItem('token');
        let formattedMyRaces = [];
        if (token) {
          const myRacesResponse = await fetch('http://127.0.0.1:5000/api/calendario/mis-carreras', {
            headers: {
              // Corrección: se utiliza el header Authorization con el esquema Bearer
              'Authorization': `Bearer ${token}`,
            },
          });

          if (myRacesResponse.ok) {
            const myRacesData = await myRacesResponse.json();
            formattedMyRaces = myRacesData.map(race => ({
              ...race,
              type: 'Running',
              date: new Date(race.fecha),
              displayDate: race.fecha,
            }));
          } else {
            console.error('Error al obtener mis carreras:', myRacesResponse.statusText);
            // Si la autenticación falla, cerrar sesión
            if (myRacesResponse.status === 401) {
              handleLogout();
            }
          }
        }

        // Combinar y ordenar eventos
        const allEvents = [...formattedF1Races, ...formattedMyRaces].sort((a, b) => a.date - b.date);
        setCombinedEvents(allEvents);
      } catch (err) {
        console.error('Error al obtener eventos:', err);
        setError('No se pudo cargar el calendario. Por favor, inténtalo de nuevo.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [handleLogout]);

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-3xl font-bold text-center mb-6">Calendario</h2>
      {loading && <p className="text-center text-gray-500">Cargando calendario...</p>}
      {error && <p className="text-center text-red-500">{error}</p>}
      {!loading && combinedEvents.length === 0 && <p className="text-center text-gray-500">No hay eventos en el calendario.</p>}
      {!loading && combinedEvents.length > 0 && (
        <div className="overflow-x-auto bg-white rounded-lg shadow-md">
          <table className="min-w-full leading-normal">
            <thead>
              <tr className="bg-gray-200">
                <th className="px-5 py-3 border-b-2 border-gray-300 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Tipo
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-300 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Fecha
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-300 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Nombre / Circuito
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-300 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Detalles
                </th>
              </tr>
            </thead>
            <tbody>
              {combinedEvents.map((event, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-5 py-5 border-b border-gray-200 text-sm">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${event.type === 'F1' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                      {event.type}
                    </span>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 text-sm">
                    {event.displayDate}
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 text-sm">
                    {event.type === 'F1' ? event.nombre_gp : event.nombre}
                    <br />
                    <span className="text-gray-600 text-xs">{event.type === 'F1' ? event.circuito : `${event.distancia} km`}</span>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 text-sm">
                    {event.type === 'Running' && (
                      <span className="text-gray-600">{`Tiempo: ${event.tiempo_terminado}`}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// Componente para añadir una nueva carrera
const AddRaceForm = ({ setCurrentPage }) => {
  const [nombre, setNombre] = useState('');
  const [fecha, setFecha] = useState('');
  const [distancia, setDistancia] = useState('');
  const [tiempo, setTiempo] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleAddRace = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const token = localStorage.getItem('token');
    
    if (!token) {
      setError("No estás autenticado. Por favor, inicia sesión.");
      return;
    }

    const newRace = {
      nombre,
      fecha,
      distancia: parseFloat(distancia),
      tiempo_terminado: tiempo
    };

    try {
      const response = await fetch('http://127.0.0.1:5000/api/calendario/add-carrera', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(newRace),
      });

      if (response.ok) {
        setSuccess('Carrera añadida exitosamente.');
        setNombre('');
        setFecha('');
        setDistancia('');
        setTiempo('');
        setTimeout(() => setCurrentPage('calendar'), 2000);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Error al añadir la carrera');
      }
    } catch (err) {
      setError('Error de red. Inténtalo de nuevo.');
    }
  };

  return (
    <div className="max-w-md mx-auto p-8 mt-12 bg-white rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Añadir Carrera</h2>
      <form onSubmit={handleAddRace}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="nombre">
            Nombre de la carrera
          </label>
          <input
            className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="nombre"
            type="text"
            placeholder="Maratón de la Ciudad"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="fecha">
            Fecha
          </label>
          <input
            className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="fecha"
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="distancia">
            Distancia (km)
          </label>
          <input
            className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="distancia"
            type="number"
            step="0.1"
            placeholder="21.1"
            value={distancia}
            onChange={(e) => setDistancia(e.target.value)}
            required
          />
        </div>
        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="tiempo">
            Tiempo terminado
          </label>
          <input
            className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
            id="tiempo"
            type="text"
            placeholder="01:35:00"
            value={tiempo}
            onChange={(e) => setTiempo(e.target.value)}
            required
          />
        </div>
        {error && <p className="text-red-500 text-xs italic mb-4 text-center">{error}</p>}
        {success && <p className="text-green-500 text-xs italic mb-4 text-center">{success}</p>}
        <div className="flex items-center justify-between">
          <button
            className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg focus:outline-none focus:shadow-outline"
            type="submit"
          >
            Añadir Carrera
          </button>
        </div>
      </form>
    </div>
  );
};

// Componente principal de la aplicación
export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState('login');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
      setCurrentPage('calendar');
    }
  }, []);

  const handleLogin = () => {
    setIsLoggedIn(true);
    setCurrentPage('calendar');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setCurrentPage('login');
  };

  // Renderizado condicional basado en el estado
  const renderPage = () => {
    if (!isLoggedIn) {
      if (currentPage === 'register') {
        return <Register setCurrentPage={setCurrentPage} />;
      }
      return <Login onLogin={handleLogin} setCurrentPage={setCurrentPage} />;
    }
    switch (currentPage) {
      case 'calendar':
        return <Calendar handleLogout={handleLogout} setCurrentPage={setCurrentPage} />;
      case 'add-race':
        return <AddRaceForm setCurrentPage={setCurrentPage} />;
      default:
        return <Calendar handleLogout={handleLogout} setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="App bg-gray-100 min-h-screen font-sans">
      <script src="https://cdn.tailwindcss.com"></script>
      <header className="bg-white shadow-md p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Calendario de Carreras</h1>
        <nav className="space-x-4">
          {!isLoggedIn ? (
            <>
              <button onClick={() => setCurrentPage('login')} className="text-blue-600 hover:text-blue-800">Login</button>
              <button onClick={() => setCurrentPage('register')} className="text-blue-600 hover:text-blue-800">Registro</button>
            </>
          ) : (
            <>
              <button onClick={() => setCurrentPage('calendar')} className="text-blue-600 hover:text-blue-800">Mi Calendario</button>
              <button onClick={() => setCurrentPage('add-race')} className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg">Añadir Carrera</button>
              <button onClick={handleLogout} className="text-red-600 hover:text-red-800">Cerrar Sesión</button>
            </>
          )}
        </nav>
      </header>
      <main className="p-4">
        {renderPage()}
      </main>
    </div>
  );
}


