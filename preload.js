const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  saveCode: (code) => ipcRenderer.invoke("save-code", code),

  compileCode: (board) => ipcRenderer.invoke("compile-code", board),

  uploadCode: (data) => ipcRenderer.invoke("upload-code", data),

  listPorts: () => ipcRenderer.invoke("list-ports")
});