import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Package, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import NavBar from '../components/NavBar';
import FormInput from '../components/FormInput';
import LoadingSpinner from '../components/LoadingSpinner';
import ToastNotification from '../components/ToastNotification';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [hubs, setHubs] = useState([]);
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [trackingId, setTrackingId] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/api/v1/hubs', {}, token)
      .then((data) => active && setHubs(data.data))
      .catch((requestError) => {
        if (requestError.status === 401) logout();
        else if (active) setError(requestError.message);
      })
      .finally(() => active && setLoadingHubs(false));
    return () => { active = false; };
  }, [token, logout]);

  const numericWeight = Number(weightKg);
  const estimate = Number.isFinite(numericWeight) && numericWeight > 0
    ? Math.round((50 + (20 * numericWeight)) * (serviceType === 'express' ? 1.5 : 1))
    : 0;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setTrackingId('');
    if (!originHubId || !destinationCity.trim() || !weightKg || numericWeight < 0.1 || numericWeight > 30) {
      setError('Complete all fields and enter a weight between 0.1 and 30 kg.');
      return;
    }
    setSubmitting(true);
    try {
      const data = await apiRequest('/api/v1/parcels', {
        method: 'POST',
        body: JSON.stringify({ originHubId, destinationCity: destinationCity.trim(), weightKg: numericWeight, serviceType })
      }, token);
      setTrackingId(data.data.trackingId);
      setToast(`Parcel booked: ${data.data.trackingId}`);
    } catch (requestError) {
      if (requestError.status === 401) { logout(); }
      else setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <NavBar />
      <ToastNotification message={toast} onClose={() => setToast('')} />
      <main className="page-container">
        <Link className="back-link" to="/my-parcels"><ArrowLeft size={16} />My parcels</Link>
        <div className="page-heading"><div><span className="eyebrow">Create shipment</span><h1>Book a parcel</h1></div></div>
        <div className="booking-layout">
          <motion.form className="booking-form card" onSubmit={submit} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="form-section">
              <span className="section-number">01</span>
              <div className="form-section-title"><h2>Route details</h2><p>Choose the origin and destination.</p></div>
              <div className="field-grid">
                <div className="form-field">
                  <label htmlFor="originHub">Origin hub</label>
                  <select id="originHub" value={originHubId} onChange={(event) => setOriginHubId(event.target.value)} disabled={loadingHubs}>
                    <option value="">Select an origin hub</option>
                    {hubs.map((hub) => <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>{hub.name}, {hub.city}{!hub.isOperational ? ' — unavailable' : ''}</option>)}
                  </select>
                </div>
                <FormInput label="Destination city" name="destinationCity" value={destinationCity} onChange={(event) => setDestinationCity(event.target.value)} placeholder="e.g. Mumbai" />
                <FormInput label="Weight (kg)" name="weightKg" type="number" min="0.1" max="30" step="0.1" value={weightKg} onChange={(event) => setWeightKg(event.target.value)} placeholder="2.5" />
              </div>
            </div>
            <div className="form-section">
              <span className="section-number">02</span>
              <div className="form-section-title"><h2>Service type</h2><p>Select the delivery speed.</p></div>
              <div className="service-grid">
                <button className={`service-card ${serviceType === 'standard' ? 'selected' : ''}`} type="button" onClick={() => setServiceType('standard')}>
                  <span className="service-icon"><Package size={20} /></span><strong>Standard</strong><small>Reliable delivery</small><b>₹50 + ₹20/kg</b>
                </button>
                <button className={`service-card ${serviceType === 'express' ? 'selected' : ''}`} type="button" onClick={() => setServiceType('express')}>
                  <span className="service-icon express"><Zap size={20} /></span><strong>Express</strong><small>Priority delivery</small><b>1.5× standard</b>
                </button>
              </div>
            </div>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="button primary booking-submit" type="submit" disabled={submitting}>
              {submitting ? <LoadingSpinner label="Booking parcel..." /> : <>Confirm booking<ArrowRight size={18} /></>}
            </button>
            {trackingId && <div className="booking-success" role="status"><strong>Tracking ID</strong><span>{trackingId}</span></div>}
          </motion.form>
          <aside className="estimate-card">
            <span className="eyebrow">Live estimate</span>
            <div className="estimate-price">Estimated charge: ₹{estimate || '0'}<small>estimated</small></div>
            <div className="estimate-details">
              <div><span>Service</span><strong>{serviceType}</strong></div>
              <div><span>Weight</span><strong>{weightKg || '—'} kg</strong></div>
              <div><span>Route</span><strong>{destinationCity || 'Destination not set'}</strong></div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
