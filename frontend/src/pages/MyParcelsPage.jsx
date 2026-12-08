import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { PackageCheck, Truck, Clock3, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import NavBar from '../components/NavBar';
import ParcelCard from '../components/ParcelCard';
import SkeletonLoader from '../components/SkeletonLoader';
import ConfirmationModal from '../components/ConfirmationModal';
import ToastNotification from '../components/ToastNotification';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const filters = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [cancelTrackingId, setCancelTrackingId] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/api/v1/parcels/my', {}, token)
      .then((data) => active && setParcels(data.data))
      .catch((requestError) => {
        if (requestError.status === 401) logout();
        else if (active) setError(requestError.message === 'Unable to load your parcels. Please try again.' ? 'Unable to load your parcels. Please try again.' : 'Unable to load your parcels. Please try again.');
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [token, logout]);

  const filtered = useMemo(() => filter === 'All' ? parcels : parcels.filter((parcel) => parcel.status === filter), [parcels, filter]);
  const total = parcels.length;
  const delivered = parcels.filter((parcel) => parcel.status === 'delivered').length;
  const transit = parcels.filter((parcel) => ['in-transit', 'out-for-delivery'].includes(parcel.status)).length;
  const active = parcels.filter((parcel) => parcel.status !== 'delivered' && parcel.status !== 'cancelled').length;

  const requestCancel = (trackingId) => setCancelTrackingId(trackingId);
  const confirmCancel = async () => {
    const parcel = parcels.find((item) => item.trackingId === cancelTrackingId);
    if (!parcel) return;
    try {
      const data = await apiRequest(`/api/v1/parcels/${parcel._id}/cancel`, { method: 'PATCH' }, token);
      setParcels((current) => current.map((item) => item._id === parcel._id ? data.data : item));
      setToast(`Cancelled ${parcel.trackingId}`);
    } catch (requestError) {
      if (requestError.status === 401) logout();
      else setError(requestError.message);
    } finally {
      setCancelTrackingId('');
    }
  };

  return (
    <div className="app-shell">
      <NavBar />
      <ToastNotification message={toast} onClose={() => setToast('')} />
      <ConfirmationModal open={Boolean(cancelTrackingId)} title="Cancel this parcel?" description="This action cannot be undone. Only booked parcels can be cancelled." confirmLabel="Cancel parcel" onConfirm={confirmCancel} onClose={() => setCancelTrackingId('')} />
      <main className="page-container">
        <div className="page-heading">
          <div><span className="eyebrow">Shipment overview</span><h1>My parcels</h1></div>
          <Link className="button primary" to="/book"><PackageCheck size={18} />Book a parcel</Link>
        </div>
        <section className="stat-grid" aria-label="Parcel summary">
          <motion.article className="stat-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}><span className="stat-icon navy"><PackageCheck size={20} /></span><div><small>Total parcels</small><strong>{total}</strong></div></motion.article>
          <motion.article className="stat-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}><span className="stat-icon green"><PackageCheck size={20} /></span><div><small>Delivered</small><strong>{delivered}</strong></div></motion.article>
          <motion.article className="stat-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}><span className="stat-icon orange"><Truck size={20} /></span><div><small>In transit</small><strong>{transit}</strong></div></motion.article>
          <motion.article className="stat-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}><span className="stat-icon purple"><Clock3 size={20} /></span><div><small>Active</small><strong>{active}</strong></div></motion.article>
        </section>
        <div className="filter-bar">
          <label htmlFor="status-filter">Status</label>
          <select
            id="status-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter parcels by status"
          >
            {filters.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
        {loading ? <SkeletonLoader /> : error ? (
          <div className="empty-state error-state" role="alert"><RotateCcw size={28} /><h2>Unable to load your parcels. Please try again.</h2><button className="button secondary" type="button" onClick={() => window.location.reload()}>Retry</button></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><PackageCheck size={34} /><h2>No parcels found</h2><p>{filter === 'All' ? 'Create your first shipment to get started.' : `No parcels with status "${filter}".`}</p>{filter === 'All' && <Link className="button primary" to="/book">Book a parcel</Link>}</div>
        ) : (
          <motion.section className="parcel-grid" initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.07 } } }}>
            {filtered.map((parcel) => (
              <motion.div key={parcel._id} variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0 } }}>
                <ParcelCard trackingId={parcel.trackingId} destinationCity={parcel.destinationCity} weightKg={parcel.weightKg} serviceType={parcel.serviceType} status={parcel.status} charge={parcel.charge} onCancel={requestCancel} />
              </motion.div>
            ))}
          </motion.section>
        )}
      </main>
    </div>
  );
}
