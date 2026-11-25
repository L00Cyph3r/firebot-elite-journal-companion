import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {SystemNameVariable} from "../variables/common";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-20T21:26:01Z", "event":"Embark", "SRV":true, "Taxi":false, "Multicrew":false, "ID":33, "StarSystem":"Byoi Thae KU-M d8-0", "SystemAddress":11316464331, "Body":"Byoi Thae KU-M d8-0 3 c", "BodyID":23, "OnStation":false, "OnPlanet":true }
export type EmbarkJournalEvent = JournalEvent & {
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

export class EmbarkEvent extends JournalEventDefinition<EmbarkJournalEvent> {
    static value: EmbarkJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        SRV: {type: 'boolean', description: 'Whether you\'re embarking from an SRV'},
        Taxi: {type: 'boolean', description: 'Whether you\'re in a taxi'},
        Multicrew: {type: 'boolean', description: 'Whether you\'re in a multicrew session'},
        ID: {type: 'number', description: 'The ID of the vehicle you\'re embarking from'},
        StarSystem: {type: 'string', description: 'The name of the system you are embarking in'},
        SystemAddress: {type: 'number', description: 'The address of the system you are embarking in'},
        Body: {type: 'string', description: 'The name of the body you are embarking in'},
        BodyID: {type: 'number', description: 'The ID of the body you are embarking in'},
        OnStation: {type: 'boolean', description: 'Whether the embark is on a station'},
        OnPlanet: {type: 'boolean', description: 'Whether the embark is on a planet'},
    }

    constructor(event: EmbarkJournalEvent) {
        super(event);
        EmbarkEvent.value = event;
        SystemNameVariable.setVariable(event.StarSystem);
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.Embark, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you are embarking.",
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

