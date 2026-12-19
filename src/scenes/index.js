import introScene from './intro.js';
import outroScene from './outro.js';

import s01Sahara from './01-sahara.js';
import s02Egypt from './02-egypt.js';
import s03Han from './03-han.js';
import s04Tang from './04-tang.js';
import s05Song from './05-song.js';
import s06Qingming from './06-qingming.js';
import s07Maya from './07-maya.js';
import s08Mughal from './08-mughal.js';
import s09Bada from './09-bada.js';
import s10Wayang from './10-wayang.js';
import s11Ukiyo from './11-ukiyo.js';
import s12Vangogh from './12-vangogh.js';
import s13Munch from './13-munch.js';
import s14Bauhaus from './14-bauhaus.js';
import s15Nosferatu from './15-nosferatu.js';
import s16Oscilloscope from './16-oscilloscope.js';
import s17Pixel from './17-pixel.js';
import s18Chat from './18-chat.js';
import s19Vaporwave from './19-vaporwave.js';
import s20Shortvideo from './20-shortvideo.js';
import s21Svg from './21-svg.js';

export const SCENES_LIST = [
  s01Sahara,
  s02Egypt,
  s03Han,
  s04Tang,
  s05Song,
  s06Qingming,
  s07Maya,
  s08Mughal,
  s09Bada,
  s10Wayang,
  s11Ukiyo,
  s12Vangogh,
  s13Munch,
  s14Bauhaus,
  s15Nosferatu,
  s16Oscilloscope,
  s17Pixel,
  s18Chat,
  s19Vaporwave,
  s20Shortvideo,
  s21Svg,
];

/**
 * Look up a scene module by its 1-based index (1..21).
 * @param {number} index
 */
export function getSceneByIndex(index) {
  const i = Math.floor(index) - 1;
  if (i < 0 || i >= SCENES_LIST.length) return null;
  return SCENES_LIST[i];
}

export { introScene, outroScene };
