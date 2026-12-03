export const fieldLandmarks = {
  'forest-sealed-pass': {
    id: 'forest-sealed-pass',
    message: '울창한 덩굴이 안쪽 숲길을 막고 있습니다.',
  },
} as const;

export type FieldLandmarkId = keyof typeof fieldLandmarks;
