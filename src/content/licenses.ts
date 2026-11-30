export interface DataSource {
  name: string;
  author: string;
  license: string;
  url: string;
}

export const OWNERSHIP_NOTICE =
  'Código propiedad de la Universidad de El Salvador, bajo licencia propietaria con todos los derechos reservados. Para adquirirlo se debe presentar una solicitud formal a la Escuela de Ingeniería de Sistemas Informáticos.';

export const AUTHORS =
  'Josias Abner Rivas Fuentes, David Alejandro Deras Cerros y Elmer Edenilson Rosales Molina';

export const MODEL_NOTICE =
  'El modelo que diagnostica las hojas se distribuye bajo Creative Commons Atribución-NoComercial-CompartirIgual 4.0 (CC BY-NC-SA 4.0). Puedes compartirlo con atribución, sin fines comerciales y bajo la misma licencia.';

export const MODEL_LICENSE_URL = 'https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode.es';

export const DATA_CHANGES_NOTICE =
  'El modelo se entrenó con estas fuentes. Se seleccionaron clases, se armonizaron etiquetas, se eliminaron duplicados y se reorganizaron los archivos. Sus autores no respaldan esta aplicación.';

export const DATA_SOURCES: DataSource[] = [
  {
    name: 'Maize, Beans and Tomatoes Image Dataset for Africa',
    author: 'osutokaggle y autores de TOM2024, Makerere, NUST y YEESI Lab',
    license: 'Apache 2.0, CC BY 4.0 y CC0 1.0',
    url: 'https://www.kaggle.com/datasets/osutokaggle/maize-beans-and-tomatoes-image-dataset-for-africa',
  },
  {
    name: 'Maize Diseases',
    author: 'Kaustav Biswal',
    license: 'CC BY-NC-SA 4.0',
    url: 'https://www.kaggle.com/datasets/kaustavbiswal/maize-diseases/data',
  },
  {
    name: 'Maize Crop Disease (Leaf)',
    author: 'Abebe Adege (2026)',
    license: 'CC BY 4.0',
    url: 'https://doi.org/10.17632/6w6gsvghfw.1',
  },
  {
    name: 'Corn Leaf',
    author: 'Labonis Workspace',
    license: 'CC BY 4.0',
    url: 'https://universe.roboflow.com/labonis-workspace/corn-leaf-hd9iy',
  },
  {
    name: 'CropDG Unified Multi-Domain',
    author: 'Saniya Verma (2024)',
    license: 'CC BY-NC-SA 4.0',
    url: 'https://doi.org/10.34740/KAGGLE/DSV/12009964',
  },
  {
    name: 'Maize in Field Dataset',
    author: 'Hamish Craze y Dave Berger (2022)',
    license: 'CC BY-NC-SA 4.0',
    url: 'https://doi.org/10.34740/KAGGLE/DSV/3603983',
  },
  {
    name: 'Maize 2',
    author: 'Workspace david-deras (Roboflow)',
    license: 'CC BY 4.0',
    url: 'https://universe.roboflow.com/david-deras/maize-2-qag1o-76kth',
  },
  {
    name: 'Corn Leaf Diseases Classification',
    author: 'Workspace david-deras (Roboflow)',
    license: 'CC BY 4.0',
    url: 'https://universe.roboflow.com/david-deras/corn-leaf-diseases-classifcation-nwmtk',
  },
  {
    name: 'Maize Nutrient Deficiency',
    author: 'Vishnu Khade (2025)',
    license: 'CC BY 4.0',
    url: 'https://doi.org/10.17632/34gb2gr7p2.1',
  },
  {
    name: 'Maize Leaf',
    author: 'Workspace david-deras (Roboflow)',
    license: 'CC BY 4.0',
    url: 'https://universe.roboflow.com/david-deras/maize-leaf-7zwoi-he5vd',
  },
  {
    name: 'Maize Deficiency Scanner',
    author: 'Workspace david-deras (Roboflow)',
    license: 'CC BY 4.0',
    url: 'https://universe.roboflow.com/david-deras/maize-deficiency-scanner-z2whz',
  },
];

export interface PhotoCredit {
  source: string;
  author: string;
  license: string;
  url: string;
  photos: string[];
}

export const PHOTO_CHANGES_NOTICE =
  'Las fotos de ejemplo se recortaron y se redujeron. Sus autores no respaldan esta aplicación.';

export const PHOTO_CREDITS: PhotoCredit[] = [
  {
    source: 'Corn Leaf',
    author: 'Labonis Workspace',
    license: 'CC BY 4.0',
    url: 'https://universe.roboflow.com/labonis-workspace/corn-leaf-hd9iy',
    photos: [
      'healthy',
      'fall_armyworm',
      'nitrogen_deficiency',
      'phosphorus_deficiency',
      'potassium_deficiency',
    ],
  },
  {
    source: 'Maize Crop Disease (Leaf)',
    author: 'Abebe Adege (2026)',
    license: 'CC BY 4.0',
    url: 'https://doi.org/10.17632/6w6gsvghfw.1',
    photos: ['common_rust', 'lethal_necrosis'],
  },
  {
    source: 'Maize Leaf',
    author: 'Workspace david-deras (Roboflow)',
    license: 'CC BY 4.0',
    url: 'https://universe.roboflow.com/david-deras/maize-leaf-7zwoi-he5vd',
    photos: ['gray_leaf_spot'],
  },
  {
    source: 'Maize, Beans and Tomatoes Image Dataset for Africa',
    author: 'osutokaggle y autores de TOM2024, Makerere, NUST y YEESI Lab',
    license: 'CC BY 4.0 y CC0 1.0',
    url: 'https://www.kaggle.com/datasets/osutokaggle/maize-beans-and-tomatoes-image-dataset-for-africa',
    photos: ['northern_corn_leaf_blight'],
  },
];
