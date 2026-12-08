import { MapPin, Scale, Truck, IndianRupee, Hash } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) {
  return (
    <article className="parcel-card">
      <div className="parcel-card-head">
        <StatusBadge status={status} />
        {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
      </div>
      <div className="tracking"><Hash size={15} /><span>{trackingId}</span></div>
      <div className="parcel-value"><MapPin size={17} /><div><small>Destination</small><strong>{destinationCity}</strong></div></div>
      <div className="parcel-value"><Scale size={17} /><div><small>Weight</small><strong>{weightKg} kg</strong></div></div>
      <div className="parcel-value"><Truck size={17} /><div><small>Service</small><strong>{serviceType}</strong></div></div>
      <div className="parcel-value"><IndianRupee size={17} /><div><small>Charge</small><strong>₹{charge}</strong></div></div>
      {status === 'booked' && <button className="cancel-button" type="button" onClick={() => onCancel(trackingId)}>Cancel parcel</button>}
    </article>
  );
}
