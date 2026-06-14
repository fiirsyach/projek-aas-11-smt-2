export default function StatusBadge({ status }) {
  const statusConfig = {
    pending: { label: 'Pending', className: 'status-pending' },
    approved: { label: 'Disetujui', className: 'status-approved' },
    rejected: { label: 'Ditolak', className: 'status-rejected' },
  };

  const config = statusConfig[status] || statusConfig.pending;

  return <span className={config.className}>{config.label}</span>;
}