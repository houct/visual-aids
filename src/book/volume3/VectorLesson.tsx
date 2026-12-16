import { guidedChapter } from '../foundations/guidedChapter';
import { combinations } from './combinations';
import { products } from './products';
import { determinants } from './determinants';
import { forces } from './forces';
import { design } from './design';
import { vectorArt } from './VectorArt';
import { designArt } from './DesignArt';

export default guidedChapter(
  {...combinations,...products,...determinants,...forces,...design},
  {...vectorArt,...designArt},
);
