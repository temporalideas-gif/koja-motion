import {buildA} from './methodA';
import {buildB} from './methodB';

/** Line geometry for a method at a canonical frame (topology lives in methodA/methodB). */
export const lineFor = (method: string, canonical: number) => (method === 'A' ? buildA(canonical) : buildB(canonical));
