import * as Blockly from "blockly/core";

export const arduinoGenerator = new Blockly.Generator("Arduino");

function generateBlockCode(block) {
  if (!block) return "";

  switch (block.type) {
    case "buzzer_setup": {
      const pin = block.getFieldValue("PIN");
      return {
        section: "setup",
        code: `  pinMode(${pin}, OUTPUT);\n`
      };
    }

    case "buzzer_on": {
      const pin = block.getFieldValue("PIN");
      return {
        section: "loop",
        code: `  digitalWrite(${pin}, HIGH);\n`
      };
    }

    case "buzzer_off": {
      const pin = block.getFieldValue("PIN");
      return {
        section: "loop",
        code: `  digitalWrite(${pin}, LOW);\n`
      };
    }

    case "buzzer_tone": {
      const pin = block.getFieldValue("PIN");
      const frequency = block.getFieldValue("FREQUENCY");
      const duration = block.getFieldValue("DURATION");

      return {
        section: "loop",
        code: `  tone(${pin}, ${frequency}, ${duration});\n`
      };
    }

    case "arduino_delay": {
      const time = block.getFieldValue("TIME");

      return {
        section: "loop",
        code: `  delay(${time});\n`
      };
    }

    default:
      return {
        section: "loop",
        code: ""
      };
  }
}

function collectCodeFromWorkspace(workspace) {
  const setupCodeSet = new Set();
  let loopCode = "";

  const topBlocks = workspace.getTopBlocks(true);

  topBlocks.forEach((topBlock) => {
    let currentBlock = topBlock;

    while (currentBlock) {
      const result = generateBlockCode(currentBlock);

      if (result.section === "setup") {
        setupCodeSet.add(result.code);
      }

      if (result.section === "loop") {
        loopCode += result.code;
      }

      currentBlock = currentBlock.getNextBlock();
    }
  });

  return {
    setupCode: Array.from(setupCodeSet).join(""),
    loopCode
  };
}

export function generateArduinoCode(workspace) {
  const { setupCode, loopCode } = collectCodeFromWorkspace(workspace);

  return `void setup() {
${setupCode}}

void loop() {
${loopCode}}
`;
}