import React from 'react';
import { Chip } from 'react-native-paper';

interface StatusBadgeProps {
  status: string;
  size?: 'small' | 'medium';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'small' }) => {
  const getStatusConfig = (): { label: string; color: string } => {
    const statusMap: Record<string, { label: string; color: string }> = {
      pending: { label: 'Pending', color: '#f59e0b' },
      diproses: { label: 'Diproses', color: '#3b82f6' },
      selesai: { label: 'Selesai', color: '#10b981' },
      approved: { label: 'Selesai', color: '#10b981' },
      ditolak: { label: 'Ditolak', color: '#ef4444' },
      rejected: { label: 'Ditolak', color: '#ef4444' },
    };
    return statusMap[status] || statusMap.pending;
  };

  const config = getStatusConfig();

  return (
    <Chip
      style={{ backgroundColor: config.color + '20' }}
      textStyle={{ color: config.color, fontSize: size === 'small' ? 10 : 12 }}
    >
      {config.label}
    </Chip>
  );
};

export default StatusBadge;