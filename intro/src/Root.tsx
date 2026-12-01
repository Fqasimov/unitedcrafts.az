import React from 'react';
import {Composition, staticFile, continueRender, delayRender} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Intro} from './Intro';

// the wordmark must render in the site's own face, not a fallback
const wait = delayRender('Loading Onest');
loadFont({family: 'Onest', url: staticFile('onest-latin.woff2'), weight: '300 700'})
  .then(() => continueRender(wait))
  .catch((err) => {
    throw err;
  });

export const Root: React.FC = () => (
  <Composition
    id="Intro"
    component={Intro}
    durationInFrames={168}
    fps={60}
    width={1080}
    height={1080}
  />
);
