import type { DiagnosisClass } from '@/content/diagnosis';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type ScanStackParamList = {
  ScanCamera: undefined;
  ScanResult: {
    imageUri: string;
    label: DiagnosisClass;
    confidence: number;
    distribution: Record<DiagnosisClass, number>;
    isUnrecognized: boolean;
    temperature: number | null;
    humidity: number | null;
    createdAt: number;
    lat?: number | null;
    lon?: number | null;
  };
};

export type HomeStackParamList = {
  HomeMain: undefined;
  Contribute: undefined;
  ScanDetail: { scanId: string };
};

export type HistoryStackParamList = {
  HistoryList: undefined;
  ScanDetail: { scanId: string };
};

export type AppTabParamList = {
  Home: undefined;
  Scan: undefined;
  History: undefined;
  Profile: undefined;
  Licenses: undefined;
  OpenSourceLicenses: undefined;
  Auth: undefined;
};
