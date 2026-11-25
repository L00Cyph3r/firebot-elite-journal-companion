import {JournalEvent, JournalEventDefinition, JournalEventProperty} from "../journal-events";
import {CommanderNameVariable} from "../variables/common";
import {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-10-23T23:04:23Z", "event":"Commander", "FID":"F7637318", "Name":"L00_Cyph3r" }
export type CommanderJournalEvent = JournalEvent & {
    FID: string;
    Name: string;
}

export class CommanderEvent extends JournalEventDefinition<CommanderJournalEvent> {
    static value: CommanderJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        FID: {type: 'string', description: "Frontier ID of the commander, unique across name-changes"},
        Name: {type: 'string', description: "Name of the commander"}
    }

    constructor(event: CommanderJournalEvent) {
        super(event)
        CommanderNameVariable.setVariable(event.Name);
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: `Triggers at the start of a new Journal file`,
            name: `${PLUGIN_SHORT_NAME}: ${this.name.replaceAll('Event', '')}`
        };
    }

    /**
     * @see {@link CommanderNameVariable}
     */
    public static FirebotVariables(): ReplaceVariable[] {
        return [];
    }

    public static FirebotFilters(): EventFilter[] {
        return this.DefaultFirebotFilters();
    }
}
