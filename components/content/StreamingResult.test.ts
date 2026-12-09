import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { shouldShowDictionaryAction, StreamingResult } from './StreamingResult';

// These assertions exercise markup only; layout is verified in the browser.
vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>();
  return { ...actual, useLayoutEffect: actual.useEffect };
});

describe('StreamingResult dictionary action', () => {
  it('hides the dictionary action while the feature is disabled', () => {
    expect(shouldShowDictionaryAction('translate')).toBe(false);
  });
});

const renderResult = (isDialogue: boolean, selectionWidth = 0) =>
  renderToStaticMarkup(
    React.createElement(StreamingResult, {
      title: 'Chat',
      anchor: {
        getBoundingClientRect: () => ({
          x: 0,
          y: 0,
          left: 0,
          top: 0,
          right: 0,
          bottom: 0,
          width: selectionWidth,
          height: 0,
          toJSON: () => ({}),
        }),
      },
      floatingGap: 10,
      isDialogue,
      onClose: () => {},
    })
  );

describe('action result width', () => {
  it('uses the selection width even before any result content arrives', () => {
    const markup = renderResult(false, 700);
    expect(markup).toContain('width:700px');
    expect(markup).toContain('max-width:calc(100vw - 20px)');
    expect(markup).not.toContain('width:max-content');
  });

  it('preserves a usable minimum for short selections', () => {
    const markup = renderResult(false, 80);
    expect(markup).toContain('width:300px');
    expect(markup).toContain('min-width:min(300px, calc(100vw - 20px))');
  });

  it('uses the previous width when the anchor has no width', () => {
    expect(renderResult(false)).toContain('width:420px');
  });

  it('keeps dialogue width independent of the selection', () => {
    const markup = renderResult(true, 700);
    expect(markup).toContain('width:480px');
    expect(markup).toContain('max-width:calc(100vw - 20px)');
  });
});

describe('conversation display controls', () => {
  it('offers sidebar display for inline conversations', () => {
    expect(renderResult(true)).toContain('aria-label="Switch to page sidebar"');
  });
  it('does not offer conversation layout controls for action results', () => {
    expect(renderResult(false)).not.toContain('Switch to page sidebar');
  });
});
