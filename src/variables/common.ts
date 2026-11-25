import firebot, {ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, VARIABLE_PREFIX} from "../constants";
import {JournalReader} from "../reader";
import {JournalEventType} from "../journal-events";

export class CommanderNameVariable {
    static value: string;

    public static getVariable(): ReplaceVariable {
        return {
            definition: {
                handle: `${VARIABLE_PREFIX}${this.name.replaceAll('Variable', '')}`,
                description: "The name of the current commander.",
                possibleDataOutput: ["text"],
                categories: ["integrations"],
            },
            evaluator: async () => {
                return this.value;
            }
        }
    }

    public static setVariable(newValue: string) {
        this.value = newValue;
    }
}

export class SystemNameVariable {
    static value: string;

    public static getVariable(): ReplaceVariable {
        return {
            definition: {
                handle: `${VARIABLE_PREFIX}${this.name.replaceAll('Variable', '')}`,
                description: "The name of the last known system.",
                possibleDataOutput: ["text"],
                categories: ["integrations", "trigger based"],
            },
            evaluator: async () => {
                return this.value;
            }
        }
    }

    public static setVariable(newValue: string) {
        if (this.value !== newValue && JournalReader.isLive) {
            firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.Location).finally();
        }
        SystemNameVariable.value = newValue;
    }
}

export class GameModeVariable {
    static value: string;

    public static getVariable(): ReplaceVariable {
        return {
            definition: {
                handle: `${VARIABLE_PREFIX}${this.name.replaceAll('Variable', '')}`,
                description: "The last known game mode (MainGame, Operations).",
                possibleDataOutput: ["text"],
                categories: ["integrations", "trigger based"],
            },
            evaluator: async () => {
                return this.value;
            }
        }
    }

    public static setVariable(newValue: string) {
        this.value = newValue;
    }
}
