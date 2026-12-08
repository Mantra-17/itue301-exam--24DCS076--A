// Base URL comes from frontend/.env (VITE_API_URL)
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';

// Each role has its own home page (used after login and when a page is not allowed for that role)
export function homeFor(role) {
  if (role === 'admin') return '/admin';
  if (role === 'agent') return '/agent';
  return '/my-parcels';
}

// Same rule as the backend. Used only to show the estimate, the server calculates the real charge.
export function estimateCharge(weightKg, serviceType) {
  const weight = Number(weightKg);
  if (!weight || weight <= 0) return 0;
  let charge = 50 + 20 * weight;
  if (serviceType === 'express') charge = charge * 1.5;
  return Math.round(charge);
}
