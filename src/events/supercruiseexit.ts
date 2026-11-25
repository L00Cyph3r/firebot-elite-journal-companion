import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {SystemNameVariable} from "../variables/common";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-18T22:09:53Z", "event":"SupercruiseExit", "Taxi":false, "Multicrew":false, "StarSystem":"Mbooni", "SystemAddress":1733119939282, "Body":"Mbooni 3 a", "BodyID":24, "BodyType":"Planet" }
export type SupercruiseExitJournalEvent = JournalEvent & {
    Taxi: boolean;
    Multicrew: boolean;
    StarSystem: string;
    SystemAddress: number;
    Body: string;
    BodyID: number;
    BodyType: string;
}

export class SupercruiseExitEvent extends JournalEventDefinition<SupercruiseExitJournalEvent> {
    static value: SupercruiseExitJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        Taxi: {type: 'boolean', description: 'Whether or not you are in a taxi'},
        Multicrew: {type: 'boolean', description: 'Whether or not you are in a multicrew'},
        StarSystem: {type: 'string', description: 'The name of the system you exited supercruise in'},
        SystemAddress: {type: 'number', description: 'The address of the system you exited supercruise in'},
        Body: {type: 'string', description: 'The name of the body you exited supercruise from'},
        BodyID: {type: 'number', description: 'The ID of the body you exited supercruise from'},
        BodyType: {type: 'string', description: 'The type of the body you exited supercruise from'},
    }

    constructor(event: SupercruiseExitJournalEvent) {
        super(event);
        SupercruiseExitEvent.value = event;
        SystemNameVariable.setVariable(event.StarSystem);
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.SupercruiseExit, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you have exited supercruise.",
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

