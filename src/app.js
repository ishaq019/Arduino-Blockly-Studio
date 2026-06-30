import * as Blockly from "blockly";
import "blockly/blocks";
import * as En from "blockly/msg/en";
import "./style.css";

import { toolbox } from "./blockly/toolbox.js";
import { registerCustomBlocks } from "./blockly/customBlocks.js";
import { generateArduinoCode } from "./blockly/arduinoGenerator.js";

Blockly.setLocale(En);

let workspace = null;

const boardSelect = document.getElementById("boardSelect");
const portSelect = document.getElementById("portSelect");

const refreshPortsBtn = document.getElementById("refreshPortsBtn");
const generateCodeBtn = document.getElementById("generateCodeBtn");
const saveCodeBtn = document.getElementById("saveCodeBtn");
const compileCodeBtn = document.getElementById("compileCodeBtn");
const uploadCodeBtn = document.getElementById("uploadCodeBtn");

const codePreview = document.getElementById("codePreview");
const statusBox = document.getElementById("statusBox");
const connectionStatus = document.getElementById("connectionStatus");

function updateStatus(message) {
  statusBox.textContent = message;
}


function getBoardDisplayName(fqbn) {
  const boardNames = {
    "arduino:avr:nano:cpu=atmega328old": "Arduino Nano - ATmega328P Old Bootloader",
    "arduino:avr:nano": "Arduino Nano - ATmega328P New Bootloader",
    "arduino:avr:uno": "Arduino Uno",
    "arduino:avr:mega": "Arduino Mega"
  };

  return boardNames[fqbn] || fqbn;
}

function initBlockly() {
  registerCustomBlocks();

  workspace = Blockly.inject("blocklyDiv", {
    toolbox,
    trashcan: true,
    scrollbars: true,
    grid: {
      spacing: 20,
      length: 3,
      colour: "#ccc",
      snap: true
    },
    zoom: {
      controls: true,
      wheel: true,
      startScale: 0.9,
      maxScale: 2,
      minScale: 0.4,
      scaleSpeed: 1.1
    }
  });

  updateStatus("Blockly custom buzzer blocks loaded.");
}

initBlockly();



function getCurrentSettings() {
  return {
    board: boardSelect.value,
    port: portSelect.value
  };
}

refreshPortsBtn.addEventListener("click", async () => {
  updateStatus("Scanning serial ports...");

  portSelect.innerHTML = "";

  try {
    const result = await window.electronAPI.listPorts();

    if (!result.success || result.ports.length === 0) {
      portSelect.innerHTML = `<option value="">No ports found</option>`;
      updateStatus("No serial ports found.");
      return;
    }

    result.ports.forEach((port) => {
      const option = document.createElement("option");
      option.value = port.path;
      option.textContent = port.friendlyName;
      portSelect.appendChild(option);
    });

    updateStatus(`Found ${result.ports.length} port(s).`);
  } catch (error) {
    portSelect.innerHTML = `<option value="">Port scan error</option>`;
    updateStatus("Port scan failed.");
    console.error(error);
  }
});

let generatedCode = "";

generateCodeBtn.addEventListener("click", () => {
  if (!workspace) {
    updateStatus("Generate failed.\n\nBlockly workspace is not initialized.");
    return;
  }

  generatedCode = generateArduinoCode(workspace);
  codePreview.textContent = generatedCode;

  updateStatus("Arduino code generated from Blockly blocks.");
});

saveCodeBtn.addEventListener("click", async () => {
  if (!generatedCode) {
    updateStatus("Save failed.\n\nGenerate Arduino code first.");
    return;
  }

  updateStatus("Saving Arduino code...");

  try {
    const result = await window.electronAPI.saveCode(generatedCode);

    if (result.success) {
      updateStatus(
        `Save successful.\n\nFile saved at:\n${result.filePath}`
      );
    } else {
      updateStatus(
        `Save failed.\n\n${result.message}\n${result.details || ""}`
      );
    }
  } catch (error) {
    updateStatus("Save failed.\n\nRenderer could not communicate with main process.");
    console.error(error);
  }
});

compileCodeBtn.addEventListener("click", async () => {
  const settings = getCurrentSettings();

  if (!generatedCode) {
    updateStatus("Compile failed.\n\nGenerate Arduino code first.");
    return;
  }

  updateStatus("Saving latest code before compile...");

  try {
    const saveResult = await window.electronAPI.saveCode(generatedCode);

    if (!saveResult.success) {
      updateStatus(`Compile failed.\n\nCould not save code.\n${saveResult.message}`);
      return;
    }

    updateStatus(
      `Compiling code...\n\nBoard: ${settings.board}\nPlease wait.`
    );

    const compileResult = await window.electronAPI.compileCode(settings.board);

    if (compileResult.success) {
      updateStatus(
        `Compile successful.\n\n${compileResult.details || ""}`
      );
    } else {
      updateStatus(
        `Compile failed.\n\n${compileResult.message}\n\n${compileResult.details || ""}`
      );
    }
  } catch (error) {
    updateStatus("Compile failed.\n\nRenderer could not communicate with main process.");
    console.error(error);
  }
});

uploadCodeBtn.addEventListener("click", async () => {
  const settings = getCurrentSettings();

  if (!generatedCode) {
    updateStatus("Upload failed.\n\nGenerate Arduino code first.");
    return;
  }

  if (!settings.port) {
    updateStatus("Upload failed.\n\nSelect a COM port first.");
    return;
  }

  updateStatus("Saving latest code before upload...");

  try {
    const saveResult = await window.electronAPI.saveCode(generatedCode);

    if (!saveResult.success) {
      updateStatus(`Upload failed.\n\nCould not save code.\n${saveResult.message}`);
      return;
    }

    updateStatus("Compiling code before upload...");

    const compileResult = await window.electronAPI.compileCode(settings.board);

    if (!compileResult.success) {
      updateStatus(
        `Upload stopped.\n\nCompile failed.\n\n${compileResult.details || compileResult.message}`
      );
      return;
    }

    updateStatus(
      `Uploading code to Arduino...\n\nBoard: ${settings.board}\nPort: ${settings.port}\n\nDo not unplug the board.`
    );

    const uploadResult = await window.electronAPI.uploadCode({
      board: settings.board,
      port: settings.port
    });

    if (uploadResult.success) {
      updateStatus(
        `Upload successful.\n\n${uploadResult.details || ""}`
      );

      connectionStatus.textContent = `Uploaded to ${settings.port}`;
    } else {
      updateStatus(
        `Upload failed.\n\n${uploadResult.message}\n\n${uploadResult.details || ""}`
      );
    }
  } catch (error) {
    updateStatus("Upload failed.\n\nRenderer could not communicate with main process.");
    console.error(error);
  }
});
