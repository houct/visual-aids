import { guidedChapter } from '../foundations/guidedChapter';
import { radians } from './radians';
import { sectors } from './sectors';
import { graphs } from './graphs';
import { models } from './models';
import { identities } from './identities';
import { synthesis } from './synthesis';
import { arcArt } from './ArcArt';
import { waveArt } from './WaveArt';
import { identityArt } from './IdentityArt';

export default guidedChapter(
  {...radians,...sectors,...graphs,...models,...identities,...synthesis},
  {...arcArt,...waveArt,...identityArt},
);
