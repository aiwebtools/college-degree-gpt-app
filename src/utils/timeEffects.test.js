import { afterEach, describe, expect, mock, test } from 'bun:test';

const sound = mock(() => Promise.resolve());
const burst = mock(() => {});
mock.module('canvas-confetti', () => ({ default: burst }));
mock.module('./soundEffects', () => ({ createPortalSounds: sound }));
mock.module('./visualEffects', () => ({ createPortalVisuals: () => {}, createFlashEffect: () => {} }));
mock.module('./portalStyles', () => ({ addTimePortalStyles: () => {} }));
const { createTimePortalEffect } = await import('./timeEffects');
const originals = { window: globalThis.window, document: globalThis.document, setTimeout: globalThis.setTimeout };
afterEach(() => {
  Object.assign(globalThis, originals);
  sound.mockClear();
  burst.mockClear();
});

function setup(popup) {
  const timers = [];
  const body = { style: {}, appendChild(node) { node.parentNode = this; }, removeChild(node) { node.parentNode = null; } };
  globalThis.document = { body, createElement: () => ({ style: {} }) };
  globalThis.window = { open: mock(() => popup), location: { href: '' } };
  globalThis.setTimeout = (callback, delay) => { timers.push({ callback, delay }); return 1; };
  return timers;
}

describe('external link portal', () => {
  test('plays the sound and confetti, then opens the destination after the portal', () => {
    const popup = { opener: {}, closed: false, location: { href: 'about:blank' } };
    const timers = setup(popup);
    const url = 'https://chatgpt.com/plugins/plugin_8043d1c491b88191b67a77745b01f02f';
    createTimePortalEffect(url, 'TRY THE CHATGPT PLUGIN FREE');
    expect(sound).toHaveBeenCalledTimes(1);
    expect(burst).toHaveBeenCalledTimes(2);
    expect(burst.mock.calls[0][0].zIndex).toBe(10000);
    expect(popup.opener).toBeNull();
    expect(popup.location.href).toBe('about:blank');
    timers.find(timer => timer.delay === 2300).callback();
    expect(popup.location.href).toBe(url);
    expect(document.body.style.animation).toBe('');
  });
  test('still opens the link in this tab when popups are blocked', () => {
    const timers = setup(null);
    createTimePortalEffect('https://aiwebtools.lovable.app/?via=aiwebtools');
    timers.find(timer => timer.delay === 2300).callback();
    expect(window.location.href).toBe('https://aiwebtools.lovable.app/?via=aiwebtools');
  });
});