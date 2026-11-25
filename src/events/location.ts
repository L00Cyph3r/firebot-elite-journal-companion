import {JournalEvent, JournalEventDefinition, JournalEventProperty} from "../journal-events";
import {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {PLUGIN_SHORT_NAME} from "../constants";
import {SystemNameVariable} from "../variables/common";

// { "timestamp":"2026-11-18T17:52:30Z", "event":"ShieldState", "ShieldsUp":false }
export type LocationJournalEvent = JournalEvent & {
    StarSystem: string;
    SystemAddress: number;
    StarClass: string;
    Docked: boolean;
    Population: number;
}

export class LocationEvent extends JournalEventDefinition<LocationJournalEvent> {
    static value: LocationJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        StarSystem: {type: 'string', description: `The name of the current star system`},
        SystemAddress: {type: 'number', description: `The address of the current star system`},
        StarClass: {type: 'string', description: `The class of the current star system`},
        Docked: {type: 'boolean', description: `True if the player is docked, false if they are not`},
        Population: {type: 'number', description: `The population of the current star system`},
    };

    constructor(event: LocationJournalEvent) {
        super(event);
        LocationEvent.value = event;
        SystemNameVariable.setVariable(event.StarSystem);
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When a Location-event triggers. Mostly on startup only.",
            name: `${PLUGIN_SHORT_NAME}: ${this.name.replaceAll('Event', '')}`
        };
    }

    public static FirebotVariables(): ReplaceVariable[] {
        return this.DefaultFirebotVariables();
    }

    public static FirebotFilters(): EventFilter[] {
        return this.DefaultFirebotFilters();
    }
}
