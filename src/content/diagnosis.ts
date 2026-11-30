import type { StatusKey } from './status';

export type DiagnosisClass =
  | 'healthy'
  | 'common_rust'
  | 'northern_corn_leaf_blight'
  | 'gray_leaf_spot'
  | 'lethal_necrosis'
  | 'fall_armyworm'
  | 'nitrogen_deficiency'
  | 'phosphorus_deficiency'
  | 'potassium_deficiency';

export const DIAGNOSIS_CLASSES: DiagnosisClass[] = [
  'healthy',
  'common_rust',
  'northern_corn_leaf_blight',
  'gray_leaf_spot',
  'lethal_necrosis',
  'fall_armyworm',
  'nitrogen_deficiency',
  'phosphorus_deficiency',
  'potassium_deficiency',
];

export interface DiagnosisInfo {
  label: string;
  looks: string;
  scientificName: string | null;
  status: StatusKey;
  description: string;
  severity: 'none' | 'low' | 'medium' | 'high' | 'critical';
  statusColor: string;
}

export const DIAGNOSIS_MAP: Record<DiagnosisClass, DiagnosisInfo> = {
  healthy: {
    label: 'Hoja sana',
    looks: 'Verde parejo, sin manchas',
    scientificName: null,
    status: 'ok',
    description: 'Hoja sin signos visibles de enfermedad o deficiencia.',
    severity: 'none',
    statusColor: '#2d6a4f',
  },
  common_rust: {
    label: 'Roya',
    looks: 'Granitos café rojizos en las dos caras de la hoja',
    scientificName: 'Puccinia sorghi',
    status: 'watch',
    description: 'Puccinia sorghi — pustulas pequenas de color marron-rojizo en ambas caras de la hoja.',
    severity: 'medium',
    statusColor: '#d4a373',
  },
  northern_corn_leaf_blight: {
    label: 'Tizón',
    looks: 'Manchas grandes, largas y secas',
    scientificName: 'Exserohilum turcicum',
    status: 'act',
    description: 'Exserohilum turcicum — lesiones alargadas de color gris-verdoso en las hojas.',
    severity: 'high',
    statusColor: '#ba1a1a',
  },
  gray_leaf_spot: {
    label: 'Mancha gris',
    looks: 'Rayas grises entre las venas',
    scientificName: 'Cercospora zeae-maydis',
    status: 'act',
    description: 'Cercospora zeae-maydis — lesiones rectangulares grisaceas delimitadas por las nervaduras.',
    severity: 'high',
    statusColor: '#ba1a1a',
  },
  lethal_necrosis: {
    label: 'Necrosis letal',
    looks: 'La planta se seca desde la punta',
    scientificName: 'MCMV y SCMV',
    status: 'act',
    description: 'MLN (MCMV + SCMV) — marchitez progresiva, necrosis desde el apice hacia la base.',
    severity: 'critical',
    statusColor: '#ba1a1a',
  },
  fall_armyworm: {
    label: 'Gusano cogollero',
    looks: 'Hojas comidas y excremento en el cogollo',
    scientificName: 'Spodoptera frugiperda',
    status: 'act',
    description: 'Spodoptera frugiperda — daño de alimentacion en el cogollo con presencia de excremento.',
    severity: 'high',
    statusColor: '#ba1a1a',
  },
  nitrogen_deficiency: {
    label: 'Falta de nitrógeno',
    looks: 'Amarillo en forma de V desde la punta',
    scientificName: null,
    status: 'watch',
    description: 'Clorosis en forma de V desde la punta de las hojas inferiores.',
    severity: 'medium',
    statusColor: '#d4a373',
  },
  phosphorus_deficiency: {
    label: 'Falta de fósforo',
    looks: 'Hoja morada',
    scientificName: null,
    status: 'watch',
    description: 'Coloracion purpura-rojiza en hojas inferiores y crecimiento lento.',
    severity: 'medium',
    statusColor: '#d4a373',
  },
  potassium_deficiency: {
    label: 'Falta de potasio',
    looks: 'La orilla de la hoja se pone amarilla y se seca',
    scientificName: null,
    status: 'watch',
    description: 'Clorosis y necrosis marginal en hojas inferiores, comenzando desde los bordes.',
    severity: 'medium',
    statusColor: '#d4a373',
  },
};
