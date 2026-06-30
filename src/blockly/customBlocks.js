import * as Blockly from "blockly/core";

export function registerCustomBlocks() {
  Blockly.Blocks["buzzer_setup"] = {
    init: function () {
      this.appendDummyInput()
        .appendField("set buzzer pin")
        .appendField(new Blockly.FieldNumber(8, 0, 53, 1), "PIN")
        .appendField("as OUTPUT");

      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(20);
      this.setTooltip("Set buzzer pin as OUTPUT.");
      this.setHelpUrl("");
    }
  };

  Blockly.Blocks["buzzer_on"] = {
    init: function () {
      this.appendDummyInput()
        .appendField("turn buzzer pin")
        .appendField(new Blockly.FieldNumber(8, 0, 53, 1), "PIN")
        .appendField("ON");

      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(20);
      this.setTooltip("Turn buzzer ON using digitalWrite HIGH.");
      this.setHelpUrl("");
    }
  };

  Blockly.Blocks["buzzer_off"] = {
    init: function () {
      this.appendDummyInput()
        .appendField("turn buzzer pin")
        .appendField(new Blockly.FieldNumber(8, 0, 53, 1), "PIN")
        .appendField("OFF");

      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(20);
      this.setTooltip("Turn buzzer OFF using digitalWrite LOW.");
      this.setHelpUrl("");
    }
  };

  Blockly.Blocks["buzzer_tone"] = {
    init: function () {
      this.appendDummyInput()
        .appendField("play tone buzzer pin")
        .appendField(new Blockly.FieldNumber(8, 0, 53, 1), "PIN")
        .appendField("frequency")
        .appendField(new Blockly.FieldNumber(1000, 31, 20000, 1), "FREQUENCY")
        .appendField("Hz for")
        .appendField(new Blockly.FieldNumber(500, 1, 10000, 1), "DURATION")
        .appendField("ms");

      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(20);
      this.setTooltip("Play a tone on buzzer using Arduino tone().");
      this.setHelpUrl("");
    }
  };

  Blockly.Blocks["arduino_delay"] = {
    init: function () {
      this.appendDummyInput()
        .appendField("wait")
        .appendField(new Blockly.FieldNumber(1000, 1, 60000, 1), "TIME")
        .appendField("ms");

      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(60);
      this.setTooltip("Wait for selected milliseconds using delay().");
      this.setHelpUrl("");
    }
  };
}