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
  description: string;
  severity: 'none' | 'low' | 'medium' | 'high' | 'critical';
  statusColor: string;
}

export const DIAGNOSIS_MAP: Record<DiagnosisClass, DiagnosisInfo> = {
  healthy: {
    label: 'Sana',
    description: 'Hoja sin signos visibles de enfermedad o deficiencia.',
    severity: 'none',
    statusColor: '#2d6a4f',
  },
  common_rust: {
    label: 'Roya Comun',
    description: 'Puccinia sorghi — pustulas pequenas de color marron-rojizo en ambas caras de la hoja.',
    severity: 'medium',
    statusColor: '#d4a373',
  },
  northern_corn_leaf_blight: {
    label: 'Tizon Foliar del Norte',
    description: 'Exserohilum turcicum — lesiones alargadas de color gris-verdoso en las hojas.',
    severity: 'high',
    statusColor: '#ba1a1a',
  },
  gray_leaf_spot: {
    label: 'Mancha Gris de la Hoja',
    description: 'Cercospora zeae-maydis — lesiones rectangulares grisaceas delimitadas por las nervaduras.',
    severity: 'high',
    statusColor: '#ba1a1a',
  },
  lethal_necrosis: {
    label: 'Necrosis Letal del Maiz',
    description: 'MLN (MCMV + SCMV) — marchitez progresiva, necrosis desde el apice hacia la base.',
    severity: 'critical',
    statusColor: '#ba1a1a',
  },
  fall_armyworm: {
    label: 'Gusano Cogollero',
    description: 'Spodoptera frugiperda — daño de alimentacion en el cogollo con presencia de excremento.',
    severity: 'high',
    statusColor: '#ba1a1a',
  },
  nitrogen_deficiency: {
    label: 'Deficiencia de Nitrogeno',
    description: 'Clorosis en forma de V desde la punta de las hojas inferiores.',
    severity: 'medium',
    statusColor: '#d4a373',
  },
  phosphorus_deficiency: {
    label: 'Deficiencia de Fosforo',
    description: 'Coloracion purpura-rojiza en hojas inferiores y crecimiento lento.',
    severity: 'medium',
    statusColor: '#d4a373',
  },
  potassium_deficiency: {
    label: 'Deficiencia de Potasio',
    description: 'Clorosis y necrosis marginal en hojas inferiores, comenzando desde los bordes.',
    severity: 'medium',
    statusColor: '#d4a373',
  },
};
