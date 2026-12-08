// Presentational only: it gets data and an onCancel function through props, it never calls the API.

const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

const STEPS = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  const color = STATUS_COLORS[status] || 'grey';
  const currentStep = STEPS.indexOf(status);

  return (
    <div className="parcel-card">
      <div className="parcel-card-top">
        <div>
          <p className="label">Tracking ID</p>
          <p className="tracking-id">{trackingId}</p>
        </div>
        <div className="badges">
          {serviceType === 'express' && <span className="tag-express">EXPRESS</span>}
          <span className={`pill pill-${color}`}>{status}</span>
        </div>
      </div>

      <div className="parcel-details">
        <div>
          <p className="label">Destination</p>
          <p>{destinationCity}</p>
        </div>
        <div>
          <p className="label">Weight</p>
          <p>{weightKg} kg</p>
        </div>
        <div>
          <p className="label">Service</p>
          <p className="capitalize">{serviceType}</p>
        </div>
        <div>
          <p className="label">Charge</p>
          <p className="charge">₹{charge}</p>
        </div>
      </div>

      {status !== 'cancelled' && (
        <ol className="progress">
          {STEPS.map((step, index) => (
            <li key={step} className={index <= currentStep ? 'done' : ''}>
              <span className="dot" />
              {step.replace(/-/g, ' ')}
            </li>
          ))}
        </ol>
      )}

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button className="btn btn-outline btn-sm" onClick={() => onCancel(trackingId)}>
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

export default ParcelCard;
