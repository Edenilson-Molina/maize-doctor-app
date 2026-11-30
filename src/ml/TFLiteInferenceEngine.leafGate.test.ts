jest.mock('react-native-fast-tflite', () => ({ loadTensorflowModel: jest.fn() }));
jest.mock('./preprocessImage', () => ({ preprocessImage: jest.fn() }));
jest.mock('./preprocessImageSkia', () => ({ preprocessImageWithSkia: jest.fn() }));
jest.mock('./imageTensor', () => ({
  ...jest.requireActual('./imageTensor'),
  relativeMahalanobisDistance: jest.fn(() => -Infinity),
}));
jest.mock('expo-asset', () => ({
  Asset: {
    fromModule: jest.fn(() => ({
      downloadAsync: jest.fn().mockResolvedValue({ localUri: 'file:///model_int8.tflite' }),
    })),
  },
}));

import { loadTensorflowModel } from 'react-native-fast-tflite';
import { preprocessImageWithSkia } from './preprocessImageSkia';
import { TFLiteInferenceEngine } from './TFLiteInferenceEngine';
import { decodeBase64ToFloat32Array } from './base64';
import labelsData from '../../assets/model/labels.json';
import oodStatsData from '../../assets/model/ood_stats.json';
import leafGateData from '../../assets/model/leaf_gate.json';

const WEIGHTS = decodeBase64ToFloat32Array(leafGateData.weights_b64);

const OUTPUTS = [
  { dataType: 'float32', shape: [1, labelsData.labels.length] },
  { dataType: 'float32', shape: [1, oodStatsData.feature_dim] },
  { dataType: 'float32', shape: [1, leafGateData.feature_dim] },
];

function confidentLogits(): Float32Array {
  const logits = new Float32Array(labelsData.labels.length);
  logits[labelsData.labels.indexOf('healthy')] = 20;
  return logits;
}

function mockModel(blockFeatures: Float32Array, outputs: unknown[] = OUTPUTS) {
  (loadTensorflowModel as jest.Mock).mockResolvedValue({
    inputs: [{ dataType: 'float32', shape: [1, 3, 224, 224] }],
    outputs,
    runSync: jest.fn(() => [
      confidentLogits().buffer,
      new Float32Array(oodStatsData.feature_dim).fill(1).buffer,
      blockFeatures.buffer,
    ]),
  });
}

describe('TFLiteInferenceEngine leaf gate', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (TFLiteInferenceEngine as any).modelPromise = null;
    (preprocessImageWithSkia as jest.Mock).mockResolvedValue(new Float32Array(3 * 224 * 224));
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  it('marks the image as unrecognized when the gate scores it above the threshold', async () => {
    mockModel(Float32Array.from(WEIGHTS));

    const result = await new TFLiteInferenceEngine().predict('file:///pot.jpg');

    expect(result.isUnrecognized).toBe(true);
  });

  it('keeps a confident prediction when the gate scores it below the threshold', async () => {
    mockModel(Float32Array.from(WEIGHTS, (w) => -w));

    const result = await new TFLiteInferenceEngine().predict('file:///leaf.jpg');

    expect(result.isUnrecognized).toBe(false);
    expect(result.label).toBe('healthy');
  });

  it('rejects a model without the third output', async () => {
    mockModel(Float32Array.from(WEIGHTS), OUTPUTS.slice(0, 2));

    await expect(new TFLiteInferenceEngine().predict('file:///leaf.jpg')).rejects.toThrow(
      /filtro de hoja/,
    );
  });
});
