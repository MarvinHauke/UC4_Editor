import { describe, expect, it } from 'vitest';
import { armedMessage, helpLineText, mapInstruction, resultHelp, type HelpInputs } from '../../src/app/helpLine.ts';

const base: HelpInputs = { saveFailed: false, message: null, startMessage: null, armedMessage: null, help: 'hovered', helpWhileArmed: false, idle: 'idle' };
const armed = { ...base, armedMessage: 'CC 112 ch 1' };

const text = (x: HelpInputs) => helpLineText(x).text;
describe('the help line order (decision 43)', () => {
  it('idle when there is nothing else', () => { expect(text({ ...base, help: null })).toBe('idle'); });
  it('the hovered help when not armed, without the accent', () => { expect(helpLineText(base)).toEqual({ text: 'hovered', accent: false }); });
  it('the instruction when armed, whatever the mouse is over, with the accent', () => {
    expect(helpLineText(armed)).toEqual({ text: 'Map CC 112 ch 1: click a control, or move one on the UC4 · Esc cancels', accent: true });
    expect(text({ ...armed, help: null })).toBe(mapInstruction('CC 112 ch 1'));
  });
  it('the reason or the result text wins only where it speaks while armed', () => {
    expect(text({ ...armed, help: 'Not an encoder', helpWhileArmed: true })).toBe('Not an encoder');
    expect(text({ ...armed, help: 'Not an encoder', helpWhileArmed: false })).toContain('Esc cancels');
  });
  it('that marker means nothing without armed Map', () => { expect(text({ ...base, helpWhileArmed: true })).toBe('hovered'); });
  it('armed beats the notes (a refusal shows once, as the result); a save failure beats armed', () => {
    expect(text({ ...armed, message: 'note', startMessage: 'start' })).toContain('Esc cancels');
    expect(text({ ...armed, message: 'broken', saveFailed: true })).toBe('broken');
  });
  it('not armed: start note, then state note, then help', () => {
    expect(text({ ...base, message: 'note', startMessage: 'start' })).toBe('start');
    expect(text({ ...base, message: 'note' })).toBe('note');
  });
  it('names the row as the monitor words it', () => {
    expect(armedMessage({ kind: 'cc', channel: 1, number: 112 })).toMatch(/112 ch 1$/);
  });
});

describe('the result item text', () => {
  it('lists the other senders and the notes', () => {
    expect(resultHelp({ text: 'Enc3 now sends CC 1', alsoSentBy: ['Enc4', 'FAd1'], notes: ['Type changed'], error: false, undoable: true })).toContain('also sent by Enc4, FAd1 · Type changed');
  });
  it('an error says nothing changed', () => { expect(resultHelp({ text: 'No', alsoSentBy: [], notes: [], error: true, undoable: false })).toBe('No · nothing changed'); });
  it('offers Cmd-Z only when there is an undo step', () => {
    const r = { text: 'Enc3 already sends CC 1', alsoSentBy: [], notes: [], error: false };
    expect(resultHelp({ ...r, undoable: false })).not.toContain('undo');
    expect(resultHelp({ ...r, undoable: true })).toContain('Cmd-Z');
  });
});
