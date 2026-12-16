import { guidedChapter } from '../foundations/guidedChapter';
import { coordinates } from './coordinates';
import { spatialDot } from './spatialDot';
import { cross } from './cross';
import { planes } from './planes';
import { spaceLines } from './spaceLines';
import { globe } from './globe';
import { conics } from './conics';
import { spaceArt } from './SpaceArt';
import { worldArt } from './WorldArt';

export default guidedChapter(
  {...coordinates,...spatialDot,...cross,...planes,...spaceLines,...globe,...conics},
  {...spaceArt,...worldArt},
);
