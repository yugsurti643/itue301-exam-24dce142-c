import { motion } from 'framer-motion';
export default function ConfirmationModal({ open, title, description, confirmLabel = 'Confirm', onConfirm, onClose }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <motion.div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onMouseDown={(event) => event.stopPropagation()}>
        <h2 id="modal-title">{title}</h2>
        <p>{description}</p>
        <div className="modal-actions">
          <button className="button secondary" type="button" onClick={onClose}>Keep parcel</button>
          <button className="button danger" type="button" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </motion.div>
    </div>
  );
}
