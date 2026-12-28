// A static build has no /send.php. Enable only when the host supplies the handler.
const configured = import.meta.env.VITE_LEAD_SUBMISSION_AVAILABLE
export const canSubmitLead = import.meta.env.BASE_URL !== '/DriveGuru/' &&
  (configured === 'true' || (configured !== 'false' && import.meta.env.DEV))
