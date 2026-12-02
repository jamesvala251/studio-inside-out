const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("atelieros", {
  shareQuotationPdf: (payload) => ipcRenderer.invoke("share-quotation-pdf", payload),
});
