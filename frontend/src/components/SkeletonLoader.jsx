export default function SkeletonLoader() {
  return (
    <div className="parcel-grid" aria-label="Loading parcels">
      {[1, 2, 3].map((item) => (
        <div className="skeleton-card" key={item}>
          <span /><span /><span /><span />
        </div>
      ))}
    </div>
  );
}
