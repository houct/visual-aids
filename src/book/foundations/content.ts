import { reals } from './reals';
import { distance } from './distance';
import { cubes } from './cubes';
import { algebra } from './algebra';
import { powers } from './powers';
import { logs } from './logs';

export const foundations = {...reals, ...distance, ...cubes, ...algebra, ...powers, ...logs};
