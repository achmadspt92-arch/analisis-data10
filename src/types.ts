export type PageId = 'sampul' | 'pendahuluan' | 'materi' | 'lab' | 'evaluasi';

export type MateriTab = 'simbol' | 'representasi' | 'pencar';

export type EvaluasiTab = 'latihan' | 'hots' | 'refleksi' | 'penutup';

export type ClassOption = 'X-1' | 'X-2' | 'X-3' | 'X-4';

export interface UserProfile {
  name: string;
  className: ClassOption;
  startedAt: string;
}

export interface DeveloperProfile {
  name: string;
  role: string;
  institution: string;
  email: string;
  academicYear: string;
  notes: string;
}

export interface NavigateOptions {
  page: PageId;
  materiTab?: MateriTab;
  evaluasiTab?: EvaluasiTab;
}

export interface StatsSummary {
  sorted: number[];
  n: number;
  min: number;
  max: number;
  mean: number;
  q1: number;
  q2: number;
  q3: number;
  iqr: number;
  lowerFence: number;
  upperFence: number;
  whiskerMin: number;
  whiskerMax: number;
  outliers: number[];
}

export interface HistogramBin {
  start: number;
  end: number;
  count: number;
  values: number[];
  label: string;
}

export interface ScatterPoint {
  x: number;
  y: number;
  label?: string;
}

export interface RegressionResult {
  slope: number;
  intercept: number;
  r: number;
  rSquared: number;
}
