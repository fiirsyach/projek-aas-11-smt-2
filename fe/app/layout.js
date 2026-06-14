import { AuthProvider } from '@/context/authContext';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata = {
  title: 'SpeakUp - Pelayanan Laporan Keluhan Online Rakyat',
  description: 'Sistem pengaduan masyarakat online',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="m-0 p-0">
        <AuthProvider>
          <Toaster position="top-right" />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}