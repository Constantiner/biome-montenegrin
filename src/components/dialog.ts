/** True while a modal dialog (the photo lightbox) is open: page shortcuts and focus moves wait. */
export function isDialogOpen(): boolean {
  return document.querySelector('dialog[open]') !== null;
}
