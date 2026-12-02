import React from 'react';
import { Composition } from 'remotion';
import { VSL, TOTAL } from './VSL';
export const Root: React.FC = () => (
  <>
    <Composition id="VSL" component={VSL} durationInFrames={TOTAL} fps={30} width={1080} height={1350} />
    <Composition id="VSL-16x9" component={VSL} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
  </>
);
