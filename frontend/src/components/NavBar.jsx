import { Link, NavLink } from 'react-router-dom';
import { PackagePlus, PackageSearch, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  return (
    <header className="navbar">
      <Link className="brand" to="/my-parcels" aria-label="SwiftParcel dashboard">
        <span className="brand-mark"><PackageSearch size={21} /></span>
        <span>SwiftParcel</span>
      </Link>
      <nav className="nav-links" aria-label="Primary navigation">
        <NavLink to="/book"><PackagePlus size={17} />Book Parcel</NavLink>
        <NavLink to="/my-parcels"><PackageSearch size={17} />My Parcels</NavLink>
        {(role === 'agent' || role === 'admin') && <NavLink to="/agent"><ShieldCheck size={17} />Agent Panel</NavLink>}
      </nav>
      <div className="nav-user">
        <div><strong>{customer?.name || 'Customer'}</strong><small>{role}</small></div>
        <button className="icon-button" type="button" onClick={logout} aria-label="Log out"><LogOut size={18} /></button>
      </div>
    </header>
  );
}
