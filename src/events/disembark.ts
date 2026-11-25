import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {SystemNameVariable} from "../variables/common";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-18T22:11:27Z", "event":"Disembark", "SRV":false, "Taxi":false, "Multicrew":false, "ID":33, "StarSystem":"Mbooni", "SystemAddress":1733119939282, "Body":"Mbooni 3 a", "BodyID":24, "OnStation":false, "OnPlanet":true }
export type DisembarkJournalEvent = JournalEvent & {
    SRV: boolean;
    Taxi: boolean;
    Multicrew: boolean;
    ID: number;
    StarSystem: string;
    SystemAddress: number;
    Body: string;
    BodyID: number;
    OnStation: boolean;
    OnPlanet: boolean;
}

export class DisembarkEvent extends JournalEventDefinition<DisembarkJournalEvent> {
    static value: DisembarkJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        SRV: {type: 'boolean', description: 'Whether you\'re disembarking from an SRV'},
        Taxi: {type: 'boolean', description: 'Whether you\'re in a taxi'},
        Multicrew: {type: 'boolean', description: 'Whether you\'re in a multicrew session'},
        ID: {type: 'number', description: 'The ID of the vehicle you\'re disembarking from'},
        StarSystem: {type: 'string', description: 'The name of the system you are disembarking in'},
        SystemAddress: {type: 'number', description: 'The address of the system you are disembarking in'},
        Body: {type: 'string', description: 'The name of the body you are disembarking in'},
        BodyID: {type: 'number', description: 'The ID of the body you are disembarking in'},
        OnStation: {type: 'boolean', description: 'Whether the disembark is on a station'},
        OnPlanet: {type: 'boolean', description: 'Whether the disembark is on a planet'},
    }

    constructor(event: DisembarkJournalEvent) {
        super(event);
        DisembarkEvent.value = event;
        SystemNameVariable.setVariable(event.StarSystem);
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.Disembark, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you are disembarking.",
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

