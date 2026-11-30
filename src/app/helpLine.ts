// What the status bar's help line says (plan 0008 decision 43). Pure, so the order is tested without a component.
import { rowText } from './monitorRows.ts';

export interface HelpInputs {
  /** A failed save: its note outranks everything. */
  saveFailed: boolean;
  message: string | null;
  startMessage: string | null;
  /** The armed Map row's message as the monitor words it ("CC 112 ch 1"), or null when Map is not armed. */
  armedMessage: string | null;
  /** The element under the mouse or focus: its help text, and whether that text speaks while Map is armed (a dimmed control's reason, the result item). */
  help: string | null;
  helpWhileArmed: boolean;
  idle: string;
}

/** "CC 112 ch 1" for the armed row, in the monitor's words. */
export const armedMessage = (row: Parameters<typeof rowText>[0]): string => { const t = rowText(row); return `${t.message} ch ${t.channel}`; };

export const mapInstruction = (message: string): string => `Map ${message}: click a control, or move one on the UC4 · Esc cancels`;

/** Save failure > Map (the reason or result text that speaks while armed, else the instruction) > start note > state note > hovered help > idle. `accent`: Map's own text is shown. */
export function helpLineText(x: HelpInputs): { text: string; accent: boolean } {
  if (x.saveFailed && x.message) return { text: x.message, accent: false };
  if (x.armedMessage !== null) return { text: x.helpWhileArmed && x.help ? x.help : mapInstruction(x.armedMessage), accent: true };
  return { text: x.startMessage ?? x.message ?? x.help ?? x.idle, accent: false };
}

/** The result item's full text for hover and keyboard focus: the line, who else sends it, the model's notes. */
export function resultHelp(r: { text: string; alsoSentBy: readonly string[]; notes: readonly string[]; error: boolean; undoable: boolean }): string {
  if (r.error) return `${r.text} · nothing changed`;
  const parts = [r.text, r.alsoSentBy.length > 0 ? `also sent by ${r.alsoSentBy.join(', ')}` : '', ...r.notes];
  if (r.undoable) parts.push('one undo step: Undo takes it back, Cmd-Z does the same');
  return parts.filter((x) => x !== '').join(' · ');
}
