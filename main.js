const path = require("path");
const fs = require("fs/promises");
const { execFile } = require("child_process");
const { SerialPort } = require("serialport");
const { app, BrowserWindow, ipcMain } = require("electron");

let mainWindow = null;
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1300,
    height: 750,
    minWidth: 1100,
    minHeight: 650,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, "dist", "index.html"));

}

  
function runCommand(command, args, timeoutMs = 30000) {
  console.log("Running command:", command);
  console.log("Arguments:", args);

  return new Promise((resolve) => {
    const child = execFile(
      command,
      args,
      {
        timeout: timeoutMs
      },
      (error, stdout, stderr) => {
        console.log("STDOUT:", stdout);
        console.log("STDERR:", stderr);

        if (error) {
          console.log("COMMAND ERROR:", error.message);

          resolve({
            success: false,
            stdout,
            stderr,
            error: error.message
          });
          return;
        }

        resolve({
          success: true,
          stdout,
          stderr,
          error: null
        });
      }
    );

    child.on("error", (error) => {
      resolve({
        success: false,
        stdout: "",
        stderr: "",
        error: error.message
      });
    });
  });
}

ipcMain.handle("test-backend", async () => {
  return {
    success: true,
    message: "Main process received request successfully."
  };
});

ipcMain.handle("save-code", async (event, code) => {
  try {
    if (!code || typeof code !== "string") {
      return {
        success: false,
        message: "No valid Arduino code received."
      };
    }

    const sketchFolderPath = path.join(__dirname, "sketches", "generated");
    const sketchFilePath = path.join(sketchFolderPath, "generated.ino");

    await fs.mkdir(sketchFolderPath, { recursive: true });
    await fs.writeFile(sketchFilePath, code, "utf8");

    console.log("Saved Arduino code at:", sketchFilePath);

    return {
      success: true,
      message: "Arduino code saved successfully.",
      filePath: sketchFilePath
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to save Arduino code.",
      details: error.message
    };
  }
});

ipcMain.handle("compile-code", async (event, board) => {
  try {
    if (!board || typeof board !== "string") {
      return {
        success: false,
        message: "No valid board selected."
      };
    }

    const sketchFolderPath = path.join(__dirname, "sketches", "generated");

    const result = await runCommand("arduino-cli", [
      "compile",
      "--fqbn",
      board,
      sketchFolderPath
    ], 30000);

    if (!result.success) {
      return {
        success: false,
        message: "Arduino compile failed.",
        details: result.stderr || result.stdout || result.error
      };
    }

    return {
      success: true,
      message: "Arduino code compiled successfully.",
      details: result.stdout || result.stderr
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to run Arduino compile command.",
      details: error.message
    };
  }
});

ipcMain.handle("upload-code", async (event, data) => {
  try {
    const { board, port } = data || {};

    if (!board || typeof board !== "string") {
      return {
        success: false,
        message: "No valid board selected."
      };
    }

    if (!port || typeof port !== "string") {
      return {
        success: false,
        message: "No valid COM port selected."
      };
    }

    const sketchFolderPath = path.join(__dirname, "sketches", "generated");

    const result = await runCommand("arduino-cli", [
      "upload",
      "-v",
      "-p",
      port,
      "--fqbn",
      board,
      sketchFolderPath
    ], 60000);

    if (!result.success) {
      return {
        success: false,
        message: "Arduino upload failed.",
        details: result.stderr || result.stdout || result.error
      };
    }

    return {
      success: true,
      message: "Arduino code uploaded successfully.",
      details: result.stdout || result.stderr
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to run Arduino upload command.",
      details: error.message
    };
  }
});

ipcMain.handle("list-ports", async () => {
  try {
    const ports = await SerialPort.list();

    const formattedPorts = ports.map((port) => {
      return {
        path: port.path,
        manufacturer: port.manufacturer || "Unknown manufacturer",
        serialNumber: port.serialNumber || "",
        vendorId: port.vendorId || "",
        productId: port.productId || "",
        friendlyName: buildPortLabel(port)
      };
    });

    return {
      success: true,
      ports: formattedPorts
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to list serial ports.",
      details: error.message,
      ports: []
    };
  }
});

function buildPortLabel(port) {
  const path = port.path || "Unknown port";
  const manufacturer = port.manufacturer || "Unknown device";

  return `${path} - ${manufacturer}`;
}

app.whenReady().then(() => {
  createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});