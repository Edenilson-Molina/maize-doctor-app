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
}

export const DIAGNOSIS_MAP: Record<DiagnosisClass, DiagnosisInfo> = {
  healthy: {
    label: 'Hoja sana',
    looks: 'Verde parejo, sin manchas',
    scientificName: null,
    status: 'ok',
  },
  common_rust: {
    label: 'Roya',
    looks: 'Granitos café rojizos en las dos caras de la hoja',
    scientificName: 'Puccinia sorghi',
    status: 'watch',
  },
  northern_corn_leaf_blight: {
    label: 'Tizón',
    looks: 'Manchas grandes, largas y secas',
    scientificName: 'Exserohilum turcicum',
    status: 'act',
  },
  gray_leaf_spot: {
    label: 'Mancha gris',
    looks: 'Rayas grises entre las venas',
    scientificName: 'Cercospora zeae-maydis',
    status: 'act',
  },
  lethal_necrosis: {
    label: 'Necrosis letal',
    looks: 'La planta se seca desde la punta',
    scientificName: 'MCMV y SCMV',
    status: 'act',
  },
  fall_armyworm: {
    label: 'Gusano cogollero',
    looks: 'Hojas comidas y excremento en el cogollo',
    scientificName: 'Spodoptera frugiperda',
    status: 'act',
  },
  nitrogen_deficiency: {
    label: 'Falta de nitrógeno',
    looks: 'Amarillo en forma de V desde la punta',
    scientificName: null,
    status: 'watch',
  },
  phosphorus_deficiency: {
    label: 'Falta de fósforo',
    looks: 'Hoja morada',
    scientificName: null,
    status: 'watch',
  },
  potassium_deficiency: {
    label: 'Falta de potasio',
    looks: 'La orilla de la hoja se pone amarilla y se seca',
    scientificName: null,
    status: 'watch',
  },
};
