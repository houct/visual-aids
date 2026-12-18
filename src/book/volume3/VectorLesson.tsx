import { guidedChapter } from '../foundations/guidedChapter';
import { VectorCombinations } from './VectorCombinations';
import { ProductLesson } from './ProductLesson';
import { determinants } from './determinants';
import { forces } from './forces';
import { design } from './design';
import { vectorArt } from './VectorArt';
import { designArt } from './DesignArt';

import { VectorScale } from './VectorScale';
import { VectorOperations } from './VectorOperations';
import { VectorBasics } from './VectorBasics';
import type { ComponentProps } from 'react';

const GuidedVectors = guidedChapter(
  {...determinants,...forces,...design},
  {...vectorArt,...designArt},
);

export default function VectorLesson(props:ComponentProps<typeof GuidedVectors>) {
  if(props.chapter.slug==='dot-products-a')return <ProductLesson {...props}/>;
  if(props.lesson.code==='ⅢA·3-1.3')return <VectorScale {...props}/>;
  if(props.lesson.code==='ⅢA·3-1.4')return <VectorCombinations {...props}/>;
  if(props.lesson.code==='ⅢA·3-1.2')return <VectorOperations {...props}/>;
  return props.lesson.code==='ⅢA·3-1.1' ? <VectorBasics {...props}/> : <GuidedVectors {...props}/>;
}
