'use client';

import Link from 'next/link';
import Image from 'next/image';
import StatusBadge from '../ui/statusBadge';

export default function LaporanCard({ laporan }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const truncateText = (text, maxLength = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <Link href={`/laporan/${laporan.id}`}>
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition duration-300 cursor-pointer">
        {laporan.image_url && (
          <div className="relative h-48 w-full">
            <Image
              src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${laporan.image_url}`}
              alt={laporan.title}
              fill
              className="object-cover"
            />
          </div>
        )}
        <div className="p-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold text-lg text-gray-800 line-clamp-1">
              {laporan.title}
            </h3>
            <StatusBadge status={laporan.status} />
          </div>
          <p className="text-gray-600 text-sm line-clamp-2 mb-3">
            {truncateText(laporan.description)}
          </p>
          <div className="flex justify-between items-center text-xs text-gray-400">
            <span>👤 {laporan.user_name}</span>
            <span>📅 {formatDate(laporan.created_at)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}