'use client';

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100">
      {children}
    </div>
  );
}