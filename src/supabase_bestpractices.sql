-- ====================================================================
-- SUPABASE POSTGRESQL BEST PRACTICE SCHEMA - PORTFOLIO ILHAM MAULANA
-- ====================================================================
-- File ini berisi struktur database, kebijakan keamanan (Row Level Security),
-- trigger otomatis, indeks performa, serta setup storage bucket.
-- Salin dan jalankan script ini di SQL Editor dashboard Supabase Anda.

-- 1. EXTENSIONS (Opsional namun sangat direkomendasikan untuk uuid_generate_v4())
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- A. TABEL UTAMA (DATABASES)
-- ==========================================

-- Tabel Profil
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    bio TEXT NOT NULL,
    bio_expanded TEXT NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    location VARCHAR(255),
    avatar_url TEXT,
    linkedin TEXT,
    github TEXT,
    resume_url TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabel Proyek
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('operations', 'data-science', 'generative-ai', 'admin')),
    image_url TEXT NOT NULL,
    tags TEXT[] NOT NULL DEFAULT '{}',
    project_url TEXT,
    date VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabel Pengalaman Kerja
CREATE TABLE IF NOT EXISTS public.experiences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company VARCHAR(255) NOT NULL,
    position VARCHAR(255) NOT NULL,
    period VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(255),
    current BOOLEAN DEFAULT false NOT NULL,
    tags TEXT[] NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabel Keterampilan (Skills)
CREATE TABLE IF NOT EXISTS public.skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(50) NOT NULL CHECK (category IN ('admin-operations', 'data-science', 'generative-ai', 'soft-skills')),
    proficiency INTEGER NOT NULL CHECK (proficiency >= 0 AND proficiency <= 100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabel Pesan Kontak Masuk (Contact Form)
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabel Sertifikasi (Certifications)
CREATE TABLE IF NOT EXISTS public.certifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    issuer VARCHAR(255) NOT NULL,
    date VARCHAR(100) NOT NULL,
    credential_id VARCHAR(100),
    credential_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabel Pendidikan (Educations)
CREATE TABLE IF NOT EXISTS public.educations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    institution VARCHAR(255) NOT NULL,
    degree VARCHAR(255) NOT NULL,
    field_of_study VARCHAR(255) NOT NULL,
    period VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- ==========================================
-- B. INDEKS UNTUK OPTIMASI PERFORMA
-- ==========================================
-- Indeks pada kolom-kolom yang sering difilter atau diurutkan
CREATE INDEX IF NOT EXISTS idx_projects_category ON public.projects(category);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON public.projects(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_experiences_created_at ON public.experiences(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_skills_category ON public.skills(category);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_certifications_created_at ON public.certifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_educations_created_at ON public.educations(created_at DESC);


-- ==========================================
-- C. KEBIJAKAN KEAMANAN (ROW LEVEL SECURITY - RLS)
-- ==========================================
-- Mengaktifkan keamanan tingkat baris di Supabase untuk mencegah akses liar.

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.educations ENABLE ROW LEVEL SECURITY;

-- 1. Kebijakan Tabel Profil
-- Semua orang dapat membaca profil
CREATE POLICY "Allow public read access to profiles" 
ON public.profiles FOR SELECT 
USING (true);

-- Hanya pengguna terautentikasi (Admin yang login) yang bisa mengedit profil
CREATE POLICY "Allow authenticated users to modify profiles" 
ON public.profiles FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);


-- 2. Kebijakan Tabel Proyek
-- Semua orang dapat membaca proyek
CREATE POLICY "Allow public read access to projects" 
ON public.projects FOR SELECT 
USING (true);

-- Hanya pengguna terautentikasi yang bisa mengelola proyek
CREATE POLICY "Allow authenticated users to manage projects" 
ON public.projects FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);


-- 3. Kebijakan Tabel Pengalaman Kerja
-- Semua orang dapat membaca pengalaman kerja
CREATE POLICY "Allow public read access to experiences" 
ON public.experiences FOR SELECT 
USING (true);

-- Hanya pengguna terautentikasi yang bisa mengelola pengalaman kerja
CREATE POLICY "Allow authenticated users to manage experiences" 
ON public.experiences FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);


-- 4. Kebijakan Tabel Keterampilan (Skills)
-- Semua orang dapat membaca keterampilan
CREATE POLICY "Allow public read access to skills" 
ON public.skills FOR SELECT 
USING (true);

-- Hanya pengguna terautentikasi yang bisa mengelola keterampilan
CREATE POLICY "Allow authenticated users to manage skills" 
ON public.skills FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);


-- 5. Kebijakan Tabel Pesan Kontak (Messages)
-- Semua orang (anonim/pengunjung) diperbolehkan mengirim pesan lewat form kontak
CREATE POLICY "Allow public to insert contact messages" 
ON public.messages FOR INSERT 
WITH CHECK (true);

-- Hanya pengguna terautentikasi (Admin) yang dapat melihat pesan masuk atau menghapusnya
CREATE POLICY "Allow authenticated users to select/delete messages" 
ON public.messages FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);


-- 6. Kebijakan Tabel Sertifikasi (Certifications)
-- Semua orang dapat membaca sertifikasi
CREATE POLICY "Allow public read access to certifications" 
ON public.certifications FOR SELECT 
USING (true);

-- Hanya pengguna terautentikasi yang bisa mengelola sertifikasi
CREATE POLICY "Allow authenticated users to manage certifications" 
ON public.certifications FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);


-- 7. Kebijakan Tabel Pendidikan (Educations)
-- Semua orang dapat membaca pendidikan
CREATE POLICY "Allow public read access to educations" 
ON public.educations FOR SELECT 
USING (true);

-- Hanya pengguna terautentikasi yang bisa mengelola pendidikan
CREATE POLICY "Allow authenticated users to manage educations" 
ON public.educations FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);


-- ==========================================
-- D. SETUP AUTOMATIC UPDATE TRIGGER (PROFILES)
-- ==========================================
-- Mengupdate kolom 'updated_at' secara otomatis ketika ada perubahan data

CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_modtime
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE PROCEDURE update_modified_column();


-- ==========================================
-- E. SETUP STORAGE BUCKETS DAN KEBIJAKAN STORAGE
-- ==========================================
-- Buat bucket dengan nama 'portfolio-images' secara manual di panel Storage Supabase,
-- lalu jalankan rule RLS storage di bawah ini untuk mengamankan file Anda.

-- Rule 1: Publik diizinkan membaca/mengunduh gambar dalam bucket 'portfolio-images'
CREATE POLICY "Public read access to images"
ON storage.objects FOR SELECT
USING (bucket_id = 'portfolio-images');

-- Rule 2: Hanya admin terautentikasi yang bisa mengunggah gambar ke bucket 'portfolio-images'
CREATE POLICY "Authenticated admin can upload images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'portfolio-images');

-- Rule 3: Hanya admin terautentikasi yang bisa mengupdate/mengganti gambar
CREATE POLICY "Authenticated admin can update images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'portfolio-images')
WITH CHECK (bucket_id = 'portfolio-images');

-- Rule 4: Hanya admin terautentikasi yang bisa menghapus gambar
CREATE POLICY "Authenticated admin can delete images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'portfolio-images');


-- ==========================================
-- F. DATA AWAL (SEED DATA / INITIAL INSERT)
-- ==========================================
-- Masukkan data profil utama, proyek, riwayat kerja, dan keahlian awal
-- Menggunakan INSERT ... ON CONFLICT DO NOTHING agar script aman dijalankan berulang kali.

-- 1. Seed Profil
INSERT INTO public.profiles (id, name, title, bio, bio_expanded, email, phone, location, avatar_url, linkedin, github)
VALUES (
    '8c9c6f2e-0738-4e8c-8f96-df67a6d8dbf1',
    'Ilham Maulana',
    'Operations & Admin Specialist | Data Science & Generative AI Enthusiast',
    'Seorang profesional dengan latar belakang kuat di bidang Administrasi, Operasional, dan Pelayanan Pelanggan. Memiliki dedikasi tinggi dalam meningkatkan efisiensi proses bisnis, dikombinasikan dengan keahlian praktis dalam Basic Data Science dan teknologi Generative AI untuk menghadirkan solusi modern berbasis data.',
    'Saya percaya bahwa masa depan administrasi dan operasional terletak pada integrasi data dan otomatisasi cerdas. Dengan pengalaman bertahun-tahun dalam mengelola alur kerja kantor, hubungan pelanggan, dan koordinasi tim, saya kini memperluas dampak saya dengan menguasai pemrograman Python, SQL database, analisis data, serta implementasi kecerdasan buatan (AI) seperti model bahasa besar (LLMs). Ini memungkinkan saya untuk tidak hanya menjalankan operasional, melainkan juga mengoptimalkan, memprediksi, dan mengotomatisasikannya.',
    'ilhamandela@gmail.com',
    '+62 812-3456-7890',
    'Jakarta, Indonesia',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=300&h=300&fit=crop',
    'https://linkedin.com/in/ilham-maulana',
    'https://github.com/ilham-maulana'
) ON CONFLICT (id) DO NOTHING;

-- 2. Seed Proyek
INSERT INTO public.projects (id, title, description, category, image_url, tags, date)
VALUES 
(
    'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
    'Sistem Otomatisasi Draft Email Customer Service',
    'Aplikasi berbasis Generative AI menggunakan model Gemini untuk menyusun draft balasan email keluhan pelanggan secara otomatis. Mengurangi waktu penulisan hingga 70% dengan tetap menjaga nada profesional dan empati.',
    'generative-ai',
    'https://images.unsplash.com/photo-1557200134-90327ee9fafa?q=80&w=600&h=400&fit=crop',
    ARRAY['Generative AI', 'Gemini API', 'Customer Service', 'Productivity'],
    'Mei 2026'
),
(
    'b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e',
    'Dashboard Analitik Kinerja Operasional & KPI',
    'Analisis data komprehensif menggunakan Python Pandas dan visualisasi berbasis web (Recharts) untuk memantau performa pelayanan pelanggan, waktu penyelesaian tiket admin, serta tingkat kepuasan.',
    'data-science',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=600&h=400&fit=crop',
    ARRAY['Data Science', 'Python', 'SQL', 'Data Analytics'],
    'Maret 2026'
),
(
    'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
    'Digitalisasi SOP & Logistik Kantor',
    'Desain ulang sistem manajemen aset dan dokumen logistik kantor dari form manual menjadi aplikasi database terpusat, menghemat 15 jam kerja administratif per minggu.',
    'operations',
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=600&h=400&fit=crop',
    ARRAY['Operations', 'Database', 'Process Improvement', 'Admin'],
    'Januari 2026'
),
(
    'd4e5f6a7-b8c9-0d1e-2f3a-4b5c6d7e8f9a',
    'Rekomendasi Penjadwalan Cerdas dengan AI',
    'Purwarupa sistem AI yang memprioritaskan jadwal pelayanan pelanggan berdasarkan analisis urgensi sentimen pesan pelanggan. Menggunakan basic Natural Language Processing (NLP).',
    'generative-ai',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&h=400&fit=crop',
    ARRAY['NLP', 'Generative AI', 'Operations Scheduling', 'Python'],
    'November 2025'
) ON CONFLICT (id) DO NOTHING;

-- 3. Seed Pengalaman Kerja
INSERT INTO public.experiences (id, company, position, period, description, location, current, tags)
VALUES
(
    'e5f6a7b8-c9d0-1e2f-3a4b-5c6d7e8f9a0b',
    'PT Solusi Utama Indonesia',
    'Operations & Customer Support Specialist',
    '2024 - Sekarang',
    'Memimpin tim administrasi dalam merancang SOP baru untuk penanganan keluhan pelanggan. Berhasil menaikkan Customer Satisfaction Score (CSAT) sebesar 18% dengan menerapkan dashboard pemantauan kinerja real-time berbasis visualisasi SQL. Melakukan otomatisasi pembuatan laporan operasional berkala menggunakan skrip pengolahan data.',
    'Jakarta, Indonesia',
    true,
    ARRAY['Operations', 'Customer Satisfaction', 'Team Coordination', 'SQL Reporting']
),
(
    'f6a7b8c9-d0e1-2f3a-4b5c-6d7e8f9a0b1c',
    'PT Global Logistics Corp',
    'Senior Administrative Specialist',
    '2022 - 2024',
    'Mengkoordinasikan kebutuhan inventaris dan administrasi untuk 5 kantor cabang. Mengaudit dokumen kepatuhan hukum operasional dan mengelola database klien utama. Berhasil mengurangi persentase kehilangan arsip hingga 0% melalui transisi arsip ke cloud storage.',
    'Jakarta, Indonesia',
    false,
    ARRAY['Administration', 'Inventory Management', 'Cloud Storage', 'Database Auditing']
),
(
    'a7b8c9d0-e1f2-3a4b-5c6d-7e8f9a0b1c2d',
    'CV Pelayanan Prima',
    'Customer Service Representative',
    '2020 - 2022',
    'Melayani rata-rata 80+ interaksi pelanggan setiap hari via telepon, live chat, dan email. Menyelesaikan konflik secara empatis dan mencatat semua umpan balik pelanggan secara detail di sistem CRM perusahaan.',
    'Jakarta, Indonesia',
    false,
    ARRAY['Customer Support', 'CRM', 'Conflict Resolution', 'Interpersonal Skills']
) ON CONFLICT (id) DO NOTHING;

-- 4. Seed Keterampilan (Skills)
INSERT INTO public.skills (id, name, category, proficiency)
VALUES
('11111111-1111-1111-1111-111111111111', 'Administrasi Perkantoran', 'admin-operations', 95),
('22222222-2222-2222-2222-222222222222', 'Optimasi Alur Kerja (SOP)', 'admin-operations', 90),
('33333333-3333-3333-3333-333333333333', 'Manajemen Hubungan Pelanggan (CRM)', 'admin-operations', 88),
('44444444-4444-4444-4444-444444444444', 'Koordinasi Operasional', 'admin-operations', 85),
('55555555-5555-5555-5555-555555555555', 'Analisis Data (Python / Pandas)', 'data-science', 75),
('66666666-6666-6666-6666-666666666666', 'SQL Database (PostgreSQL / MySQL)', 'data-science', 80),
('77777777-7777-7777-7777-777777777777', 'Visualisasi Data (Recharts / Tableau)', 'data-science', 82),
('88888888-8888-8888-8888-888888888888', 'Prompt Engineering', 'generative-ai', 85),
('99999999-9999-9999-9999-999999999999', 'LLM Integration (Gemini SDK)', 'generative-ai', 80),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'AI-Powered Automation', 'generative-ai', 78),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Empati & Active Listening', 'soft-skills', 95),
('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Komunikasi Publik', 'soft-skills', 88),
('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Kemampuan Pemecahan Masalah', 'soft-skills', 92)
ON CONFLICT (id) DO NOTHING;

-- 5. Seed Sertifikasi
INSERT INTO public.certifications (id, title, issuer, date, credential_id, credential_url)
VALUES
('c1c1c1c1-1111-1111-1111-111111111111', 'Google Advanced Data Analytics Professional Certificate', 'Coursera / Google', 'Maret 2025', 'GADA-123456', 'https://coursera.org/verify/google-data-analytics'),
('c2c2c2c2-2222-2222-2222-222222222222', 'Generative AI Fundamentals', 'Google Cloud', 'Oktober 2025', 'GCAI-789012', 'https://cloud.google.com/training'),
('c3c3c3c3-3333-3333-3333-333333333333', 'Operations Management Foundations', 'LinkedIn Learning', 'Agustus 2024', NULL, NULL)
ON CONFLICT (id) DO NOTHING;

-- 6. Seed Pendidikan (Educations)
INSERT INTO public.educations (id, institution, degree, field_of_study, period, description)
VALUES
('d1d1d1d1-1111-1111-1111-111111111111', 'Universitas Indonesia', 'Sarjana Administrasi Bisnis (S.A.B.)', 'Administrasi Bisnis & Manajemen Operasional', '2018 - 2022', 'Lulus dengan predikat Sangat Memuaskan (IPK 3.75). Aktif dalam organisasi kemahasiswaan bidang Manajemen Operasional dan Himpunan Mahasiswa Administrasi.')
ON CONFLICT (id) DO NOTHING;

