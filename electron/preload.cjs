// Exposes exactly one function to the page: reporting the theme choice ("system", "light" or
// "dark") so the window frame can follow it. Nothing else from the system is reachable.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('biomiDesktop', {
  setTheme: (choice) => ipcRenderer.send('biomi:set-theme', String(choice)),
});
