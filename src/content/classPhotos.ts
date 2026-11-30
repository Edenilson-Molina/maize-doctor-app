import type { ImageSourcePropType } from 'react-native';
import type { DiagnosisClass } from './diagnosis';

export const CLASS_PHOTOS: Record<DiagnosisClass, ImageSourcePropType> = {
  healthy: require('../../assets/reference/healthy.jpg'),
  common_rust: require('../../assets/reference/common_rust.jpg'),
  northern_corn_leaf_blight: require('../../assets/reference/northern_corn_leaf_blight.jpg'),
  gray_leaf_spot: require('../../assets/reference/gray_leaf_spot.jpg'),
  lethal_necrosis: require('../../assets/reference/lethal_necrosis.jpg'),
  fall_armyworm: require('../../assets/reference/fall_armyworm.jpg'),
  nitrogen_deficiency: require('../../assets/reference/nitrogen_deficiency.jpg'),
  phosphorus_deficiency: require('../../assets/reference/phosphorus_deficiency.jpg'),
  potassium_deficiency: require('../../assets/reference/potassium_deficiency.jpg'),
};

export const FRAMING_PHOTOS: Record<'good' | 'bad', ImageSourcePropType> = {
  good: require('../../assets/reference/frame_good.jpg'),
  bad: require('../../assets/reference/frame_bad.jpg'),
};
