import { useEffect, useState } from 'react';
import { RefreshCcw, Warehouse } from 'lucide-react';
import NavBar from '../components/NavBar';
import LoadingSpinner from '../components/LoadingSpinner';
import ToastNotification from '../components/ToastNotification';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/api/v1/hubs', {}, token);
      setHubs(data.data);
    } catch (requestError) {
      if (requestError.status === 401) logout();
      else setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const toggleHub = async (hub) => {
    try {
      const data = await apiRequest(`/api/v1/hubs/${hub._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isOperational: !hub.isOperational })
      }, token);
      setHubs((current) => current.map((item) => item._id === hub._id ? data.data : item));
      setToast(`${data.data.name} updated`);
    } catch (requestError) {
      if (requestError.status === 401) logout();
      else setError(requestError.message);
    }
  };

  return (
    <div className="app-shell">
      <NavBar />
      <ToastNotification message={toast} onClose={() => setToast('')} />
      <main className="page-container">
        <div className="page-heading"><div><span className="eyebrow">Operations tools</span><h1>Agent panel</h1></div><button className="button secondary" type="button" onClick={load}><RefreshCcw size={17} />Refresh hubs</button></div>
        {loading ? <LoadingSpinner label="Loading agent tools…" /> : error ? <div className="form-error" role="alert">{error}</div> : (
          <section className="agent-grid">
            {hubs.map((hub) => (
              <article className="hub-card" key={hub._id}>
                <span className="hub-icon"><Warehouse size={22} /></span>
                <div><h2>{hub.name}</h2><p>{hub.city} · {hub.pincode}</p></div>
                <button className={`status-toggle ${hub.isOperational ? 'on' : ''}`} type="button" onClick={() => toggleHub(hub)} aria-pressed={hub.isOperational}>
                  {hub.isOperational ? 'Operational' : 'Offline'}
                </button>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
