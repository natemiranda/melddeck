"use strict";
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("meld", {
  getFolder: () => ipcRenderer.invoke("lib:getFolder"),
  chooseFolder: () => ipcRenderer.invoke("lib:chooseFolder"),
  sync: () => ipcRenderer.invoke("lib:sync"),
  rows: () => ipcRenderer.invoke("lib:rows"),
  saveAnalysis: (id, res) => ipcRenderer.invoke("lib:saveAnalysis", id, res),
  setGroup: (id, grp) => ipcRenderer.invoke("lib:setGroup", id, grp),
  readFile: (p) => ipcRenderer.invoke("lib:readFile", p),
  onChanged: (cb) => ipcRenderer.on("lib:changed", () => cb()),
  engineAssets: () => ipcRenderer.invoke("engine:assets"),
});
