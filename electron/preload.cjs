/* Preload — the only bridge between the page and Electron.
   Kept deliberately tiny: the app is a self-contained React UI
   and needs nothing from Node. */

const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('lifeSolution', {
  isDesktop: true,
  platform: process.platform,
  version: process.versions.electron,
});
