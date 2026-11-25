import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {SystemNameVariable} from "../variables/common";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-19T00:16:20Z", "event":"SupercruiseEntry", "Taxi":false, "Multicrew":false, "StarSystem":"Fjorgyn", "SystemAddress":1281804454251 }
export type SupercruiseEntryJournalEvent = JournalEvent & {
    Taxi: boolean;
    Multicrew: boolean;
    StarSystem: string;
    SystemAddress: number;
}

export class SupercruiseEntryEvent extends JournalEventDefinition<SupercruiseEntryJournalEvent> {
    static value: SupercruiseEntryJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        Taxi: {type: 'boolean', description: 'Whether or not you are in a taxi'},
        Multicrew: {type: 'boolean', description: 'Whether or not you are in a multicrew'},
        StarSystem: {type: 'string', description: 'The name of the system you entered supercruise in'},
        SystemAddress: {type: 'number', description: 'The address of the system you entered supercruise in'}
    }

    constructor(event: SupercruiseEntryJournalEvent) {
        super(event);
        SupercruiseEntryEvent.value = event;
        SystemNameVariable.setVariable(event.StarSystem);
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.SupercruiseEntry, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you have entered supercruise.",
            name: `${PLUGIN_SHORT_NAME}: ${this.name.replaceAll('Event', '')}`
        }
    }

    public static FirebotVariables(): ReplaceVariable[] {
        return this.DefaultFirebotVariables();
    }

    public static FirebotFilters(): EventFilter[] {
        return this.DefaultFirebotFilters();
    }
}

