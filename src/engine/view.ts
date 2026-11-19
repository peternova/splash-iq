import type { CSSProperties } from 'react';
import { viewRect, type Field, type Orientation } from '../pool/coords';

/**
 * Class and style for the stage holding the pool: --aspect lets CSS size a
 * portrait pool to fit the screen height.
 */
export function stageProps(orientation: Orientation, field: Field): { className: string; style: CSSProperties } {
  const r = viewRect(orientation, field);
  return {
    className: `viewer__stage viewer__stage--${orientation}`,
    style: { '--aspect': (r.w / r.h).toFixed(4) } as CSSProperties,
  };
}
