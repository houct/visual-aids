import { guidedChapter } from '../foundations/guidedChapter';
import { exponentials } from './exponentials';
import { logLaws } from './logLaws';
import { logGraphs } from './logGraphs';
import { growth } from './growth';
import { scales } from './scales';
import { growthArt } from './GrowthArt';
import { modelArt } from './ModelArt';

export default guidedChapter(
  {...exponentials,...logLaws,...logGraphs,...growth,...scales},
  {...growthArt,...modelArt},
);
