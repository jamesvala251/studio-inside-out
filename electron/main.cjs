const { app, BrowserWindow, ipcMain, shell } = require("electron");
const { execFile } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1100,
    minHeight: 720,
    title: "STUDIO INSIDE OUT",
    backgroundColor: "#f3eee6",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.cjs"),
    },
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("http://") || url.startsWith("https://")) shell.openExternal(url);
    return { action: "deny" };
  });

  win.loadFile(path.join(__dirname, "../dist/index.html"));
}

function pastePdfIntoWhatsApp(filePath) {
  const escaped = filePath.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const scriptPath = path.join(os.tmpdir(), "atelieros-share.applescript");
  const script = `use framework "Foundation"
use framework "AppKit"
set pdfURL to current application's NSURL's fileURLWithPath:"${escaped}"
set pb to current application's NSPasteboard's generalPasteboard()
pb's clearContents()
pb's writeObjects:{pdfURL}
delay 2.4
tell application "System Events"
  if exists process "WhatsApp" then
    set frontmost of process "WhatsApp" to true
    delay 0.4
    keystroke "v" using command down
  else
    error "WhatsApp is not open"
  end if
end tell
`;
  return fs.promises.writeFile(scriptPath, script).then(
    () =>
      new Promise((resolve, reject) => {
        execFile("osascript", [scriptPath], { timeout: 20000 }, (error) => {
          if (error) reject(error);
          else resolve();
        });
      }),
  );
}

ipcMain.handle("share-quotation-pdf", async (event, payload) => {
  const phone = String(payload?.phone || "").replace(/\D/g, "");
  if (!/^91\d{10}$/.test(phone)) throw new Error("Invalid WhatsApp number");
  const text = String(payload?.text || "").slice(0, 2000);
  const filename = `${String(payload?.filename || "quotation.pdf").replace(/[^\w.-]+/g, "-")}`;
  const pdf = await event.sender.printToPDF({
    printBackground: true,
    preferCSSPageSize: true,
    pageSize: "A4",
    margins: { marginType: "none" },
  });
  const filePath = path.join(app.getPath("temp"), filename);
  await fs.promises.writeFile(filePath, pdf);

  const chat = `whatsapp://send?phone=${phone}&text=${encodeURIComponent(text)}`;
  const opened = await shell.openExternal(chat);
  if (!opened) {
    await shell.openExternal(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`);
    shell.showItemInFolder(filePath);
    return { attached: false };
  }

  try {
    await pastePdfIntoWhatsApp(filePath);
    return { attached: true };
  } catch {
    shell.showItemInFolder(filePath);
    return { attached: false };
  }
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
