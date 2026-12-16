import { guidedChapter } from '../foundations/guidedChapter';
import { chance } from './chance';
import { tables } from './tables';
import { elimination } from './elimination';
import { matrices } from './matrices';
import { linear } from './linear';
import { transitions } from './transitions';
import { chanceArt } from './ChanceArt';
import { matrixArt } from './MatrixArt';
import { mapArt } from './MapArt';

export default guidedChapter(
  {...chance,...tables,...elimination,...matrices,...linear,...transitions},
  {...chanceArt,...matrixArt,...mapArt},
);
