'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/authContext';
import api from '../../../lib/axios';
import toast from 'react-hot-toast';

export default function BuatLaporanPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: '',
    lokasi: '',
    description: '',
    category_id: ''
  });

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);

  // Ambil kategori
  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Gagal memuat kategori');
    } finally {
      setLoadingCategories(false);
    }
  };

  // Load kategori saat halaman dibuka
  useEffect(() => {
    fetchCategories();
  }, []);

  // Redirect jika belum login
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      // Validasi ukuran file max 5MB
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Ukuran file maksimal 5MB');
        return;
      }

      // Validasi harus gambar
      if (!file.type.startsWith('image/')) {
        toast.error('File harus berupa gambar');
        return;
      }

      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validasi form
    if (!formData.title.trim()) {
      toast.error('Judul laporan harus diisi');
      return;
    }

    if (!formData.lokasi.trim()) {
      toast.error('Lokasi kejadian harus diisi');
      return;
    }

    if (!formData.description.trim()) {
      toast.error('Deskripsi laporan harus diisi');
      return;
    }

    setLoading(true);

    const submitData = new FormData();

    submitData.append('title', formData.title);
    submitData.append('lokasi', formData.lokasi);
    submitData.append('description', formData.description);

    if (formData.category_id) {
      submitData.append('category_id', formData.category_id);
    }

    if (image) {
      submitData.append('image', image);
    }

    try {
      await api.post('/laporan', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Laporan berhasil dikirim!');
      router.push('/dashboard/user');
    } catch (error) {
      console.error('Error creating report:', error);

      const message =
        error.response?.data?.message || 'Gagal mengirim laporan';

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  // Loading screen
  if (authLoading || loadingCategories) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Kalau belum login
  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-3xl">

        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="text-blue-600 hover:text-blue-800 mb-4 inline-flex items-center gap-1"
          >
            ← Kembali
          </button>

          <h1 className="text-2xl font-bold text-gray-800">
            Buat Pengaduan Baru
          </h1>

          <p className="text-gray-500 mt-1">
            Isi form di bawah untuk melaporkan pengaduan Anda
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-lg shadow-md p-6 space-y-5"
        >

          {/* Judul */}
          <div>
            <label className="block text-sm font-medium text-black mb-1">
              Judul Laporan <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Contoh: Jalan Rusak di Depan Pasar"
              className="w-full px-4 py-2 border text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Lokasi */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Lokasi Kejadian <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              name="lokasi"
              value={formData.lokasi}
              onChange={handleInputChange}
              placeholder="Contoh: Jl. Merdeka No. 123"
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />

            <p className="text-xs text-gray-400 mt-1">
              Sebutkan lokasi detail agar petugas mudah menemukan
            </p>
          </div>

          {/* Kategori */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Kategori
            </label>

            <select
              name="category_id"
              value={formData.category_id}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Pilih kategori</option>

              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Deskripsi */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Deskripsi Laporan <span className="text-red-500">*</span>
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Jelaskan secara detail kejadian..."
              rows={5}
              className="w-full px-4 py-2 border border-gray-300 text-black rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              required
            />
          </div>

          {/* Upload Foto */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Foto/Bukti Pendukung
            </label>

            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-blue-400 transition">

              <div className="space-y-1 text-center">

                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="mx-auto h-40 w-auto object-cover rounded-lg"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setImage(null);
                        setImagePreview(null);
                      }}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs flex items-center justify-center"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <>
                    <svg
                      className="mx-auto h-12 w-12 text-gray-400"
                      stroke="currentColor"
                      fill="none"
                      viewBox="0 0 48 48"
                    >
                      <path
                        d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>

                    <div className="flex text-sm text-gray-600 justify-center">
                      <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500">

                        <span>Upload foto</span>

                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="sr-only"
                        />
                      </label>

                      <p className="pl-1">atau drag and drop</p>
                    </div>

                    <p className="text-xs text-gray-500">
                      PNG, JPG, GIF up to 5MB
                    </p>
                  </>
                )}

              </div>
            </div>
          </div>

          {/* Tombol */}
          <div className="flex gap-3 pt-4">

            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Mengirim...
                </>
              ) : (
                'Kirim Laporan'
              )}
            </button>

          </div>
        </form>

        {/* Informasi */}
        <div className="mt-6 bg-blue-50 rounded-lg p-4">
          <h3 className="font-semibold text-blue-800 mb-2">
            📌 Informasi
          </h3>

          <ul className="text-sm text-blue-700 space-y-1">
            <li>✓ Laporan akan diverifikasi petugas</li>
            <li>✓ Status laporan bisa dipantau di Dashboard</li>
            <li>✓ Anda akan mendapat tanggapan petugas</li>
            <li>✓ Laporan bisa diedit sebelum diverifikasi</li>
          </ul>
        </div>

      </div>
    </div>
  );
}