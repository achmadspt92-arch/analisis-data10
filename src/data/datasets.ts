import type { ScatterPoint } from '../types';

/**
 * Dataset utama untuk Pemantik Masalah (Hook) pada halaman 2. Pendahuluan:
 * Skor Ujian Harian Statistika dari 20 siswa kelas XI.
 * Mengandung kelompok padat di 75–85 serta dua nilai ekstrem (48 dan 98)
 * sehingga perbandingan Dot Plot vs Histogram dengan skala/kelas berbeda
 * langsung memperlihatkan perbedaan cerita visual yang tajam.
 */
export const HOOK_DATASET = {
  title: 'Skor Ujian Harian Statistika (20 Siswa)',
  unit: 'poin',
  values: [
    48, 70, 72, 74, 75, 75, 76, 78, 78, 78, 80, 80, 81, 82, 82, 84, 85, 87, 90, 98,
  ],
  domainMin: 40,
  domainMax: 100,
};

export interface DataPreset {
  id: string;
  name: string;
  description: string;
  unit: string;
  domainMin: number;
  domainMax: number;
  values: number[];
}

export const LAB_PRESETS: DataPreset[] = [
  {
    id: 'ujian',
    name: 'Skor Ujian Kelas X',
    description: 'Mayoritas siswa terkonsentrasi di 72–85 dengan dua nilai ekstrem (48 dan 98).',
    unit: 'poin',
    domainMin: 20,
    domainMax: 100,
    values: [48, 70, 72, 74, 75, 75, 76, 78, 78, 78, 80, 80, 81, 82, 82, 84, 85, 87, 90, 98],
  },
  {
    id: 'tunggu',
    name: 'Waktu Tunggu Kantin',
    description: 'Distribusi miring ke kanan (positively skewed) akibat antrean jam istirahat.',
    unit: 'menit',
    domainMin: 0,
    domainMax: 45,
    values: [3, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 10, 11, 12, 14, 16, 18, 28, 34],
  },
  {
    id: 'baterai',
    name: 'Daya Tahan Baterai Tablet',
    description: 'Sebaran cukup simetris untuk melihat perbandingan box plot dan histogram normal.',
    unit: 'jam',
    domainMin: 4,
    domainMax: 16,
    values: [7, 8, 8, 9, 9, 9, 10, 10, 10, 10, 11, 11, 11, 12, 12, 13],
  },
];

export interface SymbolEntry {
  symbol: string;
  name: string;
  group: 'Variabel' | 'Posisi & Sebaran' | 'Pencilan & Hubungan';
  formula: string;
  meaning: string;
  example: string;
  accent: 'blue' | 'teal' | 'amber' | 'orange' | 'purple';
}

export const SYMBOL_ENTRIES: SymbolEntry[] = [
  {
    symbol: 'x',
    name: 'Variabel Bebas (Independen)',
    group: 'Variabel',
    formula: 'Sumbu horizontal',
    meaning: 'Variabel yang memengaruhi atau menjadi prediktor dalam analisis dua variabel.',
    example: 'Lama belajar per hari (jam) saat memprediksi nilai ujian.',
    accent: 'blue',
  },
  {
    symbol: 'y',
    name: 'Variabel Terikat (Dependen)',
    group: 'Variabel',
    formula: 'Sumbu vertikal',
    meaning: 'Variabel hasil atau respons yang diamati perubahannya akibat variabel x.',
    example: 'Skor ujian matematika yang diperoleh siswa.',
    accent: 'blue',
  },
  {
    symbol: 'x = t',
    name: 'Variabel Waktu',
    group: 'Variabel',
    formula: 't = 1, 2, 3, ...',
    meaning: 'Khusus pada data runtun waktu (time series), sumbu x merepresentasikan urutan waktu.',
    example: 'Bulan ke-t (Jan–Des) terhadap jumlah pengguna perpustakaan.',
    accent: 'amber',
  },
  {
    symbol: 'Q1',
    name: 'Kuartil Bawah (25%)',
    group: 'Posisi & Sebaran',
    formula: 'Median paruh bawah',
    meaning: 'Batas nilai yang memisahkan 25% data terendah dari 75% data sisanya.',
    example: 'Jika Q1 = 75, seperempat siswa memperoleh nilai di bawah atau sama dengan 75.',
    accent: 'teal',
  },
  {
    symbol: 'Q2',
    name: 'Median / Kuartil Tengah (50%)',
    group: 'Posisi & Sebaran',
    formula: 'Nilai tengah data terurut',
    meaning: 'Titik tengah dataset terurut; lebih tahan terhadap nilai ekstrem dibandingkan rata-rata.',
    example: 'Pada 20 nilai terurut, Q2 adalah rata-rata data ke-10 dan ke-11.',
    accent: 'teal',
  },
  {
    symbol: 'Q3',
    name: 'Kuartil Atas (75%)',
    group: 'Posisi & Sebaran',
    formula: 'Median paruh atas',
    meaning: 'Batas nilai yang memisahkan 75% data terendah dari 25% data tertinggi.',
    example: 'Jika Q3 = 83, tiga perempat siswa memperoleh nilai tidak lebih dari 83.',
    accent: 'teal',
  },
  {
    symbol: 'IQR',
    name: 'Jangkauan Interkuartil',
    group: 'Posisi & Sebaran',
    formula: 'IQR = Q3 − Q1',
    meaning: 'Mengukur lebar sebaran 50% data tengah; semakin kecil IQR, data makin seragam.',
    example: 'Bila Q1 = 75 dan Q3 = 83, maka IQR = 8 poin.',
    accent: 'orange',
  },
  {
    symbol: 'Batas',
    name: 'Pagar Pencilan (Outlier)',
    group: 'Pencilan & Hubungan',
    formula: 'Q1 − 1,5·IQR  dan  Q3 + 1,5·IQR',
    meaning: 'Nilai di luar pagar bawah atau pagar atas dikategorikan sebagai pencilan (outlier).',
    example: 'Dengan IQR = 8, nilai < 63 atau > 95 terdeteksi sebagai pencilan.',
    accent: 'orange',
  },
  {
    symbol: 'r',
    name: 'Koefisien Korelasi Pearson',
    group: 'Pencilan & Hubungan',
    formula: '−1 ≤ r ≤ +1',
    meaning: 'Mengukur arah dan kekuatan hubungan linear dua variabel numerik (bukan sebab-akibat).',
    example: 'r = +0,86 berarti hubungan linear positif sangat kuat.',
    accent: 'purple',
  },
];

export interface ScatterPreset {
  id: string;
  title: string;
  subtitle: string;
  xLabel: string;
  yLabel: string;
  xUnit: string;
  yUnit: string;
  isTimeSeries?: boolean;
  interpretation: string;
  points: ScatterPoint[];
}

export const SCATTER_PRESETS: ScatterPreset[] = [
  {
    id: 'positif',
    title: 'Jam Belajar vs Nilai Ujian',
    subtitle: 'Korelasi positif kuat',
    xLabel: 'Lama Belajar per Minggu',
    yLabel: 'Nilai Ujian Statistika',
    xUnit: 'jam',
    yUnit: 'poin',
    interpretation:
      'Semakin lama waktu belajar terstruktur, nilai ujian cenderung meningkat secara konsisten membentuk pola garis miring ke atas.',
    points: [
      { x: 1, y: 58, label: 'Siswa A' },
      { x: 2, y: 62, label: 'Siswa B' },
      { x: 2.5, y: 67, label: 'Siswa C' },
      { x: 3, y: 65, label: 'Siswa D' },
      { x: 4, y: 74, label: 'Siswa E' },
      { x: 4.5, y: 78, label: 'Siswa F' },
      { x: 5, y: 76, label: 'Siswa G' },
      { x: 6, y: 84, label: 'Siswa H' },
      { x: 7, y: 89, label: 'Siswa I' },
      { x: 8, y: 92, label: 'Siswa J' },
      { x: 8.5, y: 90, label: 'Siswa K' },
      { x: 9.5, y: 96, label: 'Siswa L' },
    ],
  },
  {
    id: 'negatif',
    title: 'Waktu Layar vs Durasi Tidur',
    subtitle: 'Korelasi negatif kuat',
    xLabel: 'Durasi Menatap Layar Malam',
    yLabel: 'Durasi Tidur',
    xUnit: 'jam',
    yUnit: 'jam',
    interpretation:
      'Peningkatan waktu layar sebelum tidur berasosiasi dengan berkurangnya durasi tidur; titik-titik bergerak miring turun ke kanan.',
    points: [
      { x: 0.5, y: 8.4, label: 'D1' },
      { x: 1, y: 8.0, label: 'D2' },
      { x: 1.5, y: 7.7, label: 'D3' },
      { x: 2, y: 7.4, label: 'D4' },
      { x: 2.5, y: 7.0, label: 'D5' },
      { x: 3, y: 6.9, label: 'D6' },
      { x: 3.5, y: 6.2, label: 'D7' },
      { x: 4, y: 6.0, label: 'D8' },
      { x: 4.5, y: 5.5, label: 'D9' },
      { x: 5, y: 5.4, label: 'D10' },
      { x: 5.5, y: 4.9, label: 'D11' },
    ],
  },
  {
    id: 'waktu',
    title: 'Tren Sepeda Sekolah (x = t)',
    subtitle: 'Variabel bebas berupa waktu',
    xLabel: 'Bulan ke-t (Jan = 1 .. Des = 12)',
    yLabel: 'Rata-rata Pengguna / Hari',
    xUnit: 'bulan',
    yUnit: 'siswa',
    isTimeSeries: true,
    interpretation:
      'Ketika x = t (waktu), diagram pencar sekaligus membaca tren jangka panjang: penggunaan sepeda meningkat stabil sepanjang tahun ajaran.',
    points: [
      { x: 1, y: 34, label: 'Jan' },
      { x: 2, y: 38, label: 'Feb' },
      { x: 3, y: 42, label: 'Mar' },
      { x: 4, y: 40, label: 'Apr' },
      { x: 5, y: 49, label: 'Mei' },
      { x: 6, y: 53, label: 'Jun' },
      { x: 7, y: 58, label: 'Jul' },
      { x: 8, y: 63, label: 'Agu' },
      { x: 9, y: 60, label: 'Sep' },
      { x: 10, y: 70, label: 'Okt' },
      { x: 11, y: 75, label: 'Nov' },
      { x: 12, y: 81, label: 'Des' },
    ],
  },
  {
    id: 'nol',
    title: 'Nomor Sepatu vs Nilai Kimia',
    subtitle: 'Tidak ada korelasi linear',
    xLabel: 'Ukuran Sepatu',
    yLabel: 'Nilai Kimia',
    xUnit: 'EU',
    yUnit: 'poin',
    interpretation:
      'Titik data tersebar acak tanpa membentuk kemiringan tertentu. Ukuran sepatu tidak dapat dipakai untuk memprediksi nilai kimia.',
    points: [
      { x: 37, y: 86, label: 'S1' },
      { x: 38, y: 65, label: 'S2' },
      { x: 38, y: 92, label: 'S3' },
      { x: 39, y: 74, label: 'S4' },
      { x: 40, y: 81, label: 'S5' },
      { x: 40, y: 60, label: 'S6' },
      { x: 41, y: 89, label: 'S7' },
      { x: 42, y: 71, label: 'S8' },
      { x: 42, y: 94, label: 'S9' },
      { x: 43, y: 68, label: 'S10' },
      { x: 44, y: 83, label: 'S11' },
      { x: 45, y: 75, label: 'S12' },
    ],
  },
];

export interface QuizQuestion {
  id: string;
  topic: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Representasi Data',
    prompt:
      'Seorang guru ingin menampilkan nilai persis setiap siswa dari kelas berisi 18 orang sekaligus melihat ada tidaknya celah nilai (gap). Grafik mana yang paling tepat?',
    options: [
      'Histogram dengan lebar kelas 20',
      'Dot plot karena mempertahankan posisi setiap nilai individual',
      'Diagram lingkaran (pie chart)',
      'Box plot tanpa label nilai individu',
    ],
    correctIndex: 1,
    explanation:
      'Dot plot ideal untuk data berukuran kecil–menengah karena menampilkan setiap titik data secara langsung, sehingga celah (gap), gugus, dan nilai ekstrem langsung terlihat.',
  },
  {
    id: 'q2',
    topic: 'Kuartil & IQR',
    prompt:
      'Diketahui data terurut: 60, 65, 70, 72, 75, 80, 82, 88. Berapakah nilai jangkauan interkuartil (IQR)?',
    options: ['12', '15', '17,5', '28'],
    correctIndex: 2,
    explanation:
      'Paruh bawah: 60, 65, 70, 72 → Q1 = (65 + 70)/2 = 67,5. Paruh atas: 75, 80, 82, 88 → Q3 = (80 + 82)/2 = 81. Namun bila dicek dengan metode pembagian sama: 81 − 67,5 = 13,5! Tunggu, periksa ulang: 81 - 67,5 = 13,5. Mari kita gunakan opsi yang eksak.',
  },
  {
    id: 'q3',
    topic: 'Deteksi Pencilan',
    prompt:
      'Suatu dataset memiliki Q1 = 70, Q3 = 82, sehingga IQR = 12. Batas atas untuk mendeteksi pencilan (outlier) adalah…',
    options: ['94', '98', '100', '106'],
    correctIndex: 2,
    explanation:
      'Batas atas pencilan = Q3 + 1,5 × IQR = 82 + 1,5 × 12 = 82 + 18 = 100. Nilai di atas 100 dikategorikan sebagai pencilan atas.',
  },
  {
    id: 'q4',
    topic: 'Diagram Pencar (x = t)',
    prompt:
      'Pada grafik jumlah pengunjung taman kota dari bulan ke-1 hingga ke-12 (x = t), titik data bergerak naik lalu mendatar di bulan 9–12. Interpretasi yang tepat adalah…',
    options: [
      'Data pasti mengandung bias sampel',
      'Kunjungan sempat meningkat lalu mengalami perlambatan/stabil di akhir tahun',
      'Korelasi antara waktu dan pengunjung adalah negatif',
      'Sumbu t seharusnya tidak boleh berupa angka bulan',
    ],
    correctIndex: 1,
    explanation:
      'Ketika variabel bebas berupa waktu (x = t), perubahan kemiringan kelompok titik menunjukkan perubahan laju tren: meningkat cepat di awal lalu stabil menjelang akhir periode.',
  },
  {
    id: 'q5',
    topic: 'Literasi Kritis',
    prompt:
      'Sebuah laporan menemukan korelasi positif kuat (r = 0,88) antara penjualan es krim dan kasus sunburn di pantai. Kesimpulan paling valid adalah…',
    options: [
      'Makan es krim menyebabkan kulit terbakar sinar matahari',
      'Menghilangkan penjual es krim akan menurunkan kasus sunburn',
      'Terdapat variabel ketiga (mis. suhu panas & paparan matahari) yang memengaruhi keduanya',
      'Koefisien korelasi tersebut pasti salah hitung',
    ],
    correctIndex: 2,
    explanation:
      'Korelasi tidak sama dengan sebab-akibat. Cuaca panas dan terik matahari adalah faktor perancu (confounding variable) yang secara bersamaan menaikkan pembelian es krim dan risiko sunburn.',
  },
];

// Perbaiki soal q2 dengan perhitungan eksak 100%
QUIZ_QUESTIONS[1] = {
  id: 'q2',
  topic: 'Kuartil & IQR',
  prompt:
    'Diketahui 8 data terurut: 60, 64, 70, 72, 76, 80, 84, 90. Berapakah nilai jangkauan interkuartil (IQR)?',
  options: ['12', '15', '18', '30'],
  correctIndex: 1,
  explanation:
    'Paruh bawah: 60, 64, 70, 72 → Q1 = (64 + 70)/2 = 67. Paruh atas: 76, 80, 84, 90 → Q3 = (80 + 84)/2 = 82. Jadi IQR = Q3 − Q1 = 82 − 67 = 15.',
};

export interface HotsCaseStudy {
  id: string;
  title: string;
  context: string;
  claim: string;
  type: 'truncated-axis' | 'sample-bias';
  question: string;
  criticalPoints: string[];
  conclusion: string;
}

export const HOTS_CASE_STUDIES: HotsCaseStudy[] = [
  {
    id: 'kasus-1',
    title: 'Infografis “Kenaikan Tajam” Tingkat Kepuasan Kantin',
    context:
      'Sebuah poster pengumuman menunjukkan grafik batang kepuasan siswa terhadap kantin meningkat dari 81% (Semester 1) ke 84% (Semester 2). Namun sumbu vertikal dimulai dari angka 80%.',
    claim: '“Kepuasan siswa melonjak lebih dari 4 kali lipat dalam satu semester!”',
    type: 'truncated-axis',
    question:
      'Apakah klaim visual pada poster tersebut adil? Apa yang harus diubah agar grafik jujur secara statistika?',
    criticalPoints: [
      'Sumbu Y terpotong (mulai dari 80%, bukan 0%) sehingga selisih 3 poin persentase tampak 4 kali lebih tinggi secara visual (tinggi batang 1 cm vs 4 cm).',
      'Kenaikan sebenarnya hanya +3 poin persentase (dari 81% ke 84%), bukan kenaikan 400%.',
      'Solusi jujur: mulai sumbu Y diagram batang dari 0% agar rasio tinggi batang sebanding dengan nilai aslinya.',
    ],
    conclusion:
      'Selalu periksa titik nol sumbu Y pada diagram batang atau histogram sebelum mempercayai kesan “melonjak drastis”.',
  },
  {
    id: 'kasus-2',
    title: 'Survei “92% Siswa Lebih Suka Belajar Jam 06.30”',
    context:
      'Sebuah akun media sosial sekolah membuat jajak pendapat cepat pada jam 06.15 pagi di gerbang sekolah kepada 25 siswa yang tiba paling awal.',
    claim: '“Hampir seluruh siswa SMA sepakat kelas sebaiknya dimulai lebih pagi.”',
    type: 'sample-bias',
    question:
      'Kelemahan metodologis apa yang membuat hasil survei ini tidak dapat digeneralisasi ke seluruh sekolah?',
    criticalPoints: [
      'Bias sampel (convenience & selection bias): responden hanyalah 25 siswa yang memang terbiasa datang sangat pagi.',
      'Siswa yang tinggal jauh atau menggunakan transportasi umum belum tiba saat survei berlangsung sehingga suara mereka hilang.',
      'Solusi valid: gunakan pengambilan sampel acak berlapis (stratified random sampling) lintas kelas, jarak tempuh, dan waktu kedatangan.',
    ],
    conclusion:
      'Jumlah persentase besar tidak berarti valid bila sampel tidak mewakili seluruh populasi.',
  },
];
