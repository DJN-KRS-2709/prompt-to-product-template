// The one line the screen shows after a person clicks Approve or Turn down.
// It comes from the app, never from the model: after Approve the model only writes a short closing reply
// ("No action.", "Done"), which would read as wrong right after someone approved something.
// outcome.note is the app's own line, for example "Send the follow-up: approved. Dry run, so nothing left the app."
export function outcomeText(data, approved) {
  const d = data || {};
  if (d.error) return d.error;
  if (!approved) return 'Turned down. Nothing was done.';
  return d.outcome?.error || d.outcome?.note || 'Done.';
}
