import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PackageCheck, Eye, EyeOff, ArrowRight } from 'lucide-react';
import FormInput from '../components/FormInput';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function LoginPage() {
  const [register, setRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const { login } = useAuth();
  const navigate = useNavigate();

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.email || !form.password || (register && !form.name)) {
      setError(register ? 'Name, email and password are required.' : 'Email and password are required.');
      return;
    }
    setLoading(true);
    try {
      const path = register ? '/api/v1/auth/register' : '/api/v1/auth/login';
      const data = await apiRequest(path, { method: 'POST', body: JSON.stringify(form) });
      login(data);
      navigate(data.customer.role === 'agent' || data.customer.role === 'admin' ? '/agent' : '/my-parcels');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-shell">
      <motion.section className="login-panel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
        <div className="brand login-brand"><span className="brand-mark"><PackageCheck size={22} /></span><span>SwiftParcel</span></div>
        <div className="login-heading">
          <span className="eyebrow">{register ? 'Create account' : 'Welcome back'}</span>
          <h1>{register ? 'Start shipping with confidence.' : 'Manage every delivery.'}</h1>
          <p>{register ? 'Create a customer account to book and track parcels.' : 'Sign in to book, monitor and manage your shipments.'}</p>
        </div>
        <form className="login-form" onSubmit={submit} noValidate>
          {register && <FormInput label="Full name" name="name" value={form.name} onChange={update} placeholder="Aarav Shah" autoComplete="name" />}
          <FormInput label="Email address" name="email" type="email" value={form.email} onChange={update} placeholder="you@company.com" autoComplete="email" />
          {register && <FormInput label="Phone" name="phone" value={form.phone} onChange={update} placeholder="+91 98765 43210" autoComplete="tel" />}
          <div className="password-field">
            <FormInput label="Password" name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={update} placeholder="Enter your password" autoComplete={register ? 'new-password' : 'current-password'} />
            <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button primary login-button" type="submit" disabled={loading}>
            {loading ? <LoadingSpinner label={register ? 'Creating account...' : 'Signing in...'} /> : <>{register ? 'Create account' : 'Sign in'}<ArrowRight size={18} /></>}
          </button>
        </form>
        <button className="text-button" type="button" onClick={() => { setRegister(!register); setError(''); }}>
          {register ? 'Already have an account? Sign in' : 'New to SwiftParcel? Create an account'}
        </button>
      </motion.section>
      <motion.aside className="login-visual" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="visual-grid" />
        <div className="visual-copy">
          <span className="visual-pill">Live logistics network</span>
          <h2>Every parcel.<br />Every mile.</h2>
          <p>One clear view from booking desk to final delivery.</p>
        </div>
        <div className="route-card">
          <div className="route-line"><span /><span /></div>
          <div><small>Ahmedabad</small><strong>Origin hub</strong></div>
          <div><small>Surat</small><strong>Destination</strong></div>
        </div>
      </motion.aside>
    </main>
  );
}
