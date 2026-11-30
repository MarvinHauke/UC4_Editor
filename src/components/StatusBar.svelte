<script lang="ts">
  // The help line and, beside it: the problem and warning counts (both open the dialog), "last exported", and the library's save status.
  import type { LibraryState } from '../storage/index.ts';
  import { formatExported } from '../app/format.ts';
  import type { Warning } from '../model/index.ts';
  import { showWarningItem, warningItem } from '../app/statusInfo.ts';
  import { offerShort, type SwitchUi } from '../app/switchNote.svelte.ts';

  import { resultHelp } from '../app/helpLine.ts';
  import { useMap } from '../app/mapFlow.svelte.ts';

  interface Props { accent?: boolean; waiting?: number; onopenconnections?: () => void; help: string; state: LibraryState | null; onopenproblems?: () => void; warnings?: readonly Warning[]; onopenwarnings?: () => void; exportWarnings?: number; onopenexport?: () => void; switchUi?: SwitchUi | null; ignored?: number }
  let { accent = false, waiting = 0, onopenconnections, help, state: lib, onopenproblems, warnings = [], onopenwarnings, exportWarnings = 0, onopenexport, switchUi = null, ignored = 0 }: Props = $props();
  const map = useMap().flow;
  const label = $derived(lib ? { saved: 'saved', saving: 'saving…', failed: 'not saved' }[lib.saveStatus] : '');
  const count = $derived(lib?.problems.length ?? 0);
  const item = $derived(warningItem(warnings.length, ignored));
</script>

<footer>
  <p class="help" class:accent aria-live="polite">{help}</p>
  {#if exportWarnings > 0}
    <button type="button" class="warnings exported" onclick={() => { onopenexport?.(); }}
      data-help="The file was written as it is: these warnings are in it, nothing is blocked · click to review them"><span aria-hidden="true">▲</span>&nbsp;{exportWarnings} warning{exportWarnings === 1 ? '' : 's'}</button>
  {/if}
  {#if waiting > 0}
    <button type="button" class="received" onclick={() => { onopenconnections?.(); }}
      data-help="Dump received: your work is unchanged · click to review or dismiss it in Connections">Dump received: open Connections</button>
  {/if}
  {#if map.result && !switchUi?.offer}
    {@const r = map.result}
    <span class="result" class:error={r.error} role="status">
      <!-- Focusable on purpose: keyboard focus shows the full text in the help line, as hover does. -->
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <span class="text" tabindex="0" data-help={resultHelp(r)} data-help-armed>{r.text}{#if r.alsoSentBy.length > 0}<span class="also">&nbsp;· also sent by {r.alsoSentBy.length}</span>{/if}</span>
      {#if r.undoable}<button type="button" data-help="Undo: takes this back (one undo step) · Cmd-Z does the same" onclick={() => { map.undo(); }}>Undo</button>{/if}
    </span>
  {/if}
  {#if switchUi?.offer}
    <span class="switch" role="status" data-help={`${switchUi.offer.text} · Switch shows it; No keeps what you have`}>
      <span>{offerShort(switchUi.offer)}</span>
      <button type="button" class="yes" onclick={() => { switchUi.accept(false); }}>Switch</button>
      <button type="button" data-help="No: keeps what you have until you open another setup · the “Don't ask again” box is in Connections, under the MIDI monitor" onclick={() => { switchUi.decline(false); }}>No</button>
    </span>
  {:else if switchUi?.note}
    <span class="switch" role="status" data-help="The editor switched as you asked · Back returns to the setup and groups you had">
      <span>{switchUi.note.text}</span>
      <button type="button" onclick={() => { switchUi.back(); }}>Back</button>
    </span>
  {/if}
  {#if lib}
    <div class="status">
      {#if count > 0}
        <button type="button" class="problems" onclick={() => { onopenproblems?.(); }}
          data-help="Problems: values the UC4 would not accept, marked in red · click to review and show them"><span aria-hidden="true">●</span>&nbsp;{count} problem{count === 1 ? '' : 's'}</button>
      {/if}
      {#if showWarningItem({ offer: !!switchUi?.offer, note: !!switchUi?.note, exportWarnings })}
        <button type="button" class="warnings" class:clear={item.clear} onclick={() => { onopenwarnings?.(); }}
          data-help={item.clear ? (ignored > 0 ? 'Warnings in this setup: none are open · click to review the ignored ones' : 'Warnings in this setup: none · click to open the list') : 'Warnings in this setup: two controls that can play together send the same message; nothing is blocked · click to review, show or ignore them'}><span aria-hidden="true">{item.clear ? '✓' : '▲'}</span>&nbsp;{item.text}</button>
      {/if}
      <span data-help="Last exported: when you last exported all setups as a configuration">last exported: {formatExported(lib.exportState.lastWholeExportAt)}</span>
      <span class="saved" class:failed={lib.saveStatus === 'failed'} data-help="Library status: every change is saved in this browser">{label}</span>
    </div>
  {/if}
</footer>

<style>
  footer {
    display: flex; gap: var(--space-4); align-items: center; height: 36px; padding: 0 var(--space-4);
    background: var(--surface); border-top: 1px solid var(--border);
  }
  p { margin: 0; }
  .help { flex: 1; min-width: 12ch; padding-left: var(--space-2); border-left: 3px solid transparent; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .help.accent { border-left-color: var(--accent); }
  .status { flex: none; display: flex; gap: var(--space-4); align-items: center; color: var(--text-muted); font-size: var(--text-sm); }
  .problems { flex: none; display: inline-flex; align-items: center; min-height: 24px; padding: 0 var(--space-2); font: inherit; font-size: var(--text-sm); color: var(--danger); background: var(--surface-2); border: 1px solid var(--border); border-radius: var(--radius); cursor: pointer; }
  .problems:hover { background: var(--accent-soft); }
  .problems:focus-visible { outline: none; border-color: var(--accent); box-shadow: var(--focus-ring); }
  .warnings { flex: none; display: inline-flex; align-items: center; min-height: 24px; padding: 0 var(--space-2); font: inherit; font-size: var(--text-sm); color: var(--warn); background: var(--surface-2); border: 1px solid var(--border); border-radius: var(--radius); cursor: pointer; }
  .warnings.clear { color: var(--text-muted); }
  .warnings:hover { background: var(--accent-soft); }
  .warnings:focus-visible { outline: none; border-color: var(--accent); box-shadow: var(--focus-ring); }
  .switch { flex: none; display: flex; align-items: center; gap: var(--space-2); color: var(--text); font-size: var(--text-sm); }
  .switch button, .result button { min-width: 24px; min-height: 24px; padding: 0 var(--space-2); font: inherit; color: var(--text); background: var(--surface-2); border: 1px solid var(--border); border-radius: var(--radius); cursor: pointer; }
  .switch button:hover, .result button:hover { background: var(--accent-soft); }
  .switch .yes { color: var(--on-accent); background: var(--accent); border-color: var(--accent); }
  .switch button:focus-visible, .result button:focus-visible { outline: none; border-color: var(--accent); box-shadow: var(--focus-ring); }
  .result { flex: 0 1 auto; min-width: 0; display: flex; align-items: center; gap: var(--space-3); font-size: var(--text-sm); color: var(--text); }
  .result .text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-radius: var(--radius); }
  .result .text:focus-visible { outline: none; box-shadow: var(--focus-ring); }
  .result button { flex: none; }
  .result .also { color: var(--text-muted); }
  .result.error { color: var(--danger); }
  .received { flex: none; min-height: 24px; padding: 0 var(--space-2); font: inherit; font-size: var(--text-sm); color: var(--text); background: var(--accent-soft); border: 1px solid var(--accent); border-radius: var(--radius); cursor: pointer; }
  .received:focus-visible { outline: none; box-shadow: var(--focus-ring); }
  .failed { color: var(--danger); font-weight: 600; }
</style>
