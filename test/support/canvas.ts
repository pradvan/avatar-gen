// Headless canvas: node-canvas stands in for document.createElement('canvas').
import { createCanvas } from 'canvas';

(globalThis as unknown as { document: unknown }).document = {
  createElement: (tag: string) => {
    if (tag === 'canvas') return createCanvas(1, 1);
    throw new Error(`document.createElement(${tag}) not supported headless`);
  },
};
