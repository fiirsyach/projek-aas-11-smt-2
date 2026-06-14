// app/page.js

'use client';

import Link from 'next/link';
import Image from 'next/image';
import logo from "@/components/ui/logo.png";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#ece9df] overflow-hidden">
      {/* Navbar */}
      <nav className="w-full bg-[#f8f6ef]/90 backdrop-blur-md px-8 md:px-16 py-5 flex items-center justify-between sticky top-0 z-50 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <h1 className="text-4xl font-extrabold text-[#143c45]">
            SpeakUp
          </h1>

          <p className="hidden md:block text-lg text-[#143c45] font-medium mt-1">
            (Pelayanan Laporan Keluhan Online Rakyat)
          </p>
        </div>

        <div className="flex items-center gap-10">
          <div className="hidden md:flex items-center gap-8 text-[#143c45] text-sm font-medium">
            <a href="#" className="hover:text-[#f08a47] transition">
              Home
            </a>

            <a href="#features" className="hover:text-[#f08a47] transition">
              Features
            </a>

            <a href="#about" className="hover:text-[#f08a47] transition">
              About
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/register"
              className="bg-[#f08a47] hover:bg-[#df7d3d] transition-all duration-300 text-white px-6 py-2.5 rounded-2xl font-semibold shadow-lg shadow-orange-300/30"
            >
              Daftar
            </Link>

            <Link
              href="/login"
              className="bg-[#143c45] hover:bg-[#0f2f36] transition-all duration-300 text-white px-6 py-2.5 rounded-2xl font-semibold shadow-lg"
            >
              Masuk
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#2563eb] text-white px-8 md:px-20 py-24">
        {/* Background Blur */}
        <div className="absolute top-30 right-30 w-[320px] h-80 bg-white/10 rounded-full blur-3xl"></div>

        <div className="absolute bottom-25 left-25 w-70 h-70 bg-white/10 rounded-full blur-3xl"></div>

        {/* Grid */}
        <div className="relative grid md:grid-cols-2 gap-20 items-center">
          {/* Hero Image */}
          <div className="flex justify-center md:justify-start">
            <div className="relative">
              {/* Glow */}
              <div className="absolute inset-0 bg-white/20 blur-3xl rounded-full scale-110"></div>

              {/* Main Circle */}
              <div className="relative w-85 h-85 rounded-full overflow-hidden border-10 border-white/20 shadow-2xl bg-[#ece9df]">
                <Image
                  src={logo}
                  alt="Hero"
                  width={340}  // w-85 = 340px (85 * 4)
                  height={340}
                  className="object-cover"
                />
              </div>

              {/* Floating Badge */}
              <div className="absolute -bottom-5 -right-5 bg-white text-[#143c45] px-5 py-3 rounded-2xl shadow-xl">
                <p className="text-2xl font-extrabold">24/7</p>

                <p className="text-sm font-medium">
                  Pelayanan Aktif
                </p>
              </div>

              {/* Floating Circle */}
              <div className="absolute top-5 -left-5 w-16 h-16 rounded-full bg-orange-400 flex items-center justify-center text-2xl shadow-xl">
                📢
              </div>
            </div>
          </div>

          {/* Hero Text */}
          <div>
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-4 py-2 rounded-full mb-6 backdrop-blur-md">
              <span className="w-2 h-2 bg-green-400 rounded-full"></span>

              <p className="text-sm font-medium">
                Platform Pengaduan Digital Indonesia
              </p>
            </div>

            <h2 className="text-5xl md:text-6xl font-extrabold leading-tight">
              Layanan Aspirasi dan
              <br />
              Pengaduan Online
              <br />
              Rakyat
            </h2>

            <p className="mt-6 text-lg text-gray-100 max-w-2xl leading-relaxed">
              Sampaikan laporan Anda langsung kepada instansi pemerintah
              berwenang dengan proses yang cepat, transparan, dan mudah
              dipantau secara real-time.
            </p>

            {/* Mini Cards */}
            <div className="flex flex-wrap gap-4 mt-8">
              <div className="bg-white/10 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/10">
                <p className="text-2xl font-bold">24/7</p>

                <p className="text-sm text-gray-200">
                  Layanan Aktif
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/10">
                <p className="text-2xl font-bold">500+</p>

                <p className="text-sm text-gray-200">
                  Instansi
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/10">
                <p className="text-2xl font-bold">98%</p>

                <p className="text-sm text-gray-200">
                  Kepuasan
                </p>
              </div>
            </div>

            {/* Button */}
            <Link href="/login">
              <button className="mt-10 bg-[#f08a47] hover:bg-[#df7d3d] hover:scale-105 transition-all duration-300 px-8 py-4 rounded-2xl font-bold shadow-2xl shadow-orange-400/30">
                Get Started →
              </button>
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="border-t border-white/20 mt-24 pt-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
            <div>
              <h3 className="text-6xl font-extrabold">
                4.821
              </h3>

              <p className="mt-3 text-xl text-gray-200">
                Laporan Masuk
              </p>
            </div>

            <div>
              <h3 className="text-6xl font-extrabold">
                3.647
              </h3>

              <p className="mt-3 text-xl text-gray-200">
                Terselesaikan
              </p>
            </div>

            <div>
              <h3 className="text-6xl font-extrabold">
                98%
              </h3>

              <p className="mt-3 text-xl text-gray-200">
                Kepuasan Warga
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="py-24 px-8"
      >
        <div className="text-center mb-16">
          <p className="text-[#f08a47] font-semibold">
            FITUR UNGGULAN
          </p>

          <h2 className="text-5xl font-extrabold text-[#143c45] mt-3">
            Kenapa Menggunakan SpeakUp?
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-10 max-w-6xl mx-auto">
          {/* Card 1 */}
          <div className="bg-white border border-gray-200 hover:-translate-y-2 transition-all duration-300 shadow-md hover:shadow-2xl rounded-4xl p-8">
            <div className="w-20 h-20 bg-[#d9f08f] rounded-3xl flex items-center justify-center text-4xl shadow-md">
              📷
            </div>

            <h3 className="mt-6 font-bold text-2xl text-[#143c45]">
              Upload Bukti Foto
            </h3>

            <p className="mt-4 text-gray-600 leading-relaxed">
              Sertakan foto sebagai bukti laporan agar proses
              penanganan lebih terpercaya dan akurat.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white border border-gray-200 hover:-translate-y-2 transition-all duration-300 shadow-md hover:shadow-2xl rounded-4xl p-8">
            <div className="w-20 h-20 bg-[#a8ddf3] rounded-3xl flex items-center justify-center text-4xl shadow-md">
              🔎
            </div>

            <h3 className="mt-6 font-bold text-2xl text-[#143c45]">
              Pantau Status
            </h3>

            <p className="mt-4 text-gray-600 leading-relaxed">
              Pantau perkembangan laporan Anda secara real-time
              mulai dari pending hingga selesai.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white border border-gray-200 hover:-translate-y-2 transition-all duration-300 shadow-md hover:shadow-2xl rounded-4xl p-8">
            <div className="w-20 h-20 bg-[#f5e68d] rounded-3xl flex items-center justify-center text-4xl shadow-md">
              💬
            </div>

            <h3 className="mt-6 font-bold text-2xl text-[#143c45]">
              Diskusi Warga
            </h3>

            <p className="mt-4 text-gray-600 leading-relaxed">
              Warga dapat memberikan komentar, dukungan,
              dan masukan terhadap laporan yang dibuat.
            </p>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section
        id="about"
        className="px-8 pb-24"
      >
        <div className="max-w-6xl mx-auto bg-white rounded-[40px] p-10 md:p-16 shadow-xl">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            {/* Left */}
            <div>
              <p className="text-[#f08a47] font-semibold">
                Tentang SpeakUp
              </p>

              <h2 className="text-5xl font-extrabold text-[#143c45] mt-4 leading-tight">
                Platform Pengaduan Modern
                untuk Masyarakat Indonesia
              </h2>

              <p className="mt-6 text-gray-600 leading-relaxed text-lg">
                SpeakUp hadir sebagai solusi digital untuk membantu
                masyarakat menyampaikan aspirasi dan pengaduan
                kepada instansi terkait secara mudah, aman,
                dan transparan.
              </p>

              <div className="mt-8 flex gap-4">
                <div className="bg-[#2563eb]/10 px-5 py-4 rounded-2xl">
                  <p className="text-3xl font-extrabold text-[#2563eb]">
                    500+
                  </p>

                  <p className="text-sm text-gray-600">
                    Instansi Aktif
                  </p>
                </div>

                <div className="bg-[#f08a47]/10 px-5 py-4 rounded-2xl">
                  <p className="text-3xl font-extrabold text-[#f08a47]">
                    10K+
                  </p>

                  <p className="text-sm text-gray-600">
                    Pengguna
                  </p>
                </div>
              </div>
            </div>

            {/* Right */}
            <div className="relative">
              <div className="absolute inset-0 bg-[#2563eb]/20 blur-3xl rounded-full"></div>

              <div className="relative bg-[#2563eb] rounded-[40px] p-10 text-white shadow-2xl">
                <h3 className="text-3xl font-bold">
                  Transparan & Cepat
                </h3>

                <p className="mt-5 text-gray-200 leading-relaxed">
                  Semua laporan dapat dipantau secara langsung oleh
                  masyarakat sehingga proses penanganan menjadi
                  lebih terbuka dan terpercaya.
                </p>

                <div className="mt-8 space-y-4">
                  <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md">
                    ✓ Tracking laporan real-time
                  </div>

                  <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md">
                    ✓ Sistem aman & terenkripsi
                  </div>

                  <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md">
                    ✓ Dukungan berbagai instansi
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-8 pb-24">
        <div className="max-w-6xl mx-auto bg-[#143c45] rounded-[40px] p-12 md:p-16 text-white relative overflow-hidden">
          <div className="absolute top-25 right-25 w-62.5 h-62.5 bg-white/10 rounded-full blur-3xl"></div>

          <div className="relative flex flex-col md:flex-row items-center justify-between gap-10">
            <div>
              <p className="text-orange-300 font-semibold mb-3">
                SIAP MEMULAI?
              </p>

              <h2 className="text-5xl font-extrabold leading-tight">
                Suarakan Keluhan Anda
                Sekarang Juga
              </h2>

              <p className="mt-5 text-gray-300 text-lg max-w-2xl">
                Laporkan masalah di sekitar Anda dengan mudah dan
                bantu menciptakan lingkungan yang lebih baik.
              </p>
            </div>

            <Link href="/login">
              <button className="bg-[#f08a47] hover:bg-[#df7d3d] hover:scale-105 transition-all duration-300 px-8 py-4 rounded-2xl font-bold shadow-xl whitespace-nowrap">
                Mulai Sekarang →
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-300 py-10 px-8 bg-[#f8f6ef]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl font-extrabold text-[#143c45]">
              SpeakUp
            </h2>

            <p className="text-sm text-gray-600 mt-2">
              Platform Aspirasi dan Pengaduan Online Rakyat Indonesia
            </p>
          </div>

          <div className="flex gap-6 text-sm text-[#143c45] font-medium">
            <a href="#">Home</a>
            <a href="#">Features</a>
            <a href="#">About</a>
            <a href="#">Contact</a>
          </div>
        </div>
      </footer>
    </main>
  );
}