import { CameraType } from 'omega-game-engine';
import { amount, choice, number, SettingSection, text, toggle } from '../settings/setting-fields';
import { SettingsTarget } from '../settings/settings-target';

const perspective = (camera: SettingsTarget) => camera.get('cameraType') === CameraType.PERSPECTIVE;
const orthographic = (camera: SettingsTarget) => !perspective(camera);
const toTexture = (camera: SettingsTarget) => !!camera.get('targetTexture');

/** What a camera sets. Labels are catalog keys. */
export const CAMERA_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      toggle('main_camera', 'isMain', { hint: 'info.main_camera' }),
      toggle('post_processing', 'postProcessing', { hint: 'info.post_processing' }),
      choice('projection', 'cameraType', [[CameraType.PERSPECTIVE, 'perspective'], [CameraType.ORTHOGRAPHIC, 'orthographic']]),
      number('field_of_view', 'fieldOfView', '°', 10, 150, 1, { when: perspective }),
      amount('view_height', 'orthoSize', 'm', 0.5, 0.01, { hint: 'info.view_height', when: orthographic }),
      amount('near', 'nearPlane', 'm', 0.01, 0.001, { hint: 'info.near', when: perspective }),
      amount('far', 'farPlane', 'm', 10, 0.01, { hint: 'info.far' }),
    ],
  },
  {
    title: 'title.texture',
    fields: [
      text('texture_name', 'targetTexture', { hint: 'info.texture_name' }),
      amount('width', 'targetWidth', 'px', 1, 1, { when: toTexture }),
      amount('height', 'targetHeight', 'px', 1, 1, { when: toTexture }),
    ],
  },
];
