import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";
import {SystemNameVariable} from "../variables/common";

// { "timestamp":"2026-11-18T22:19:30Z", "event":"Liftoff", "SRVType":"testbuggy", "SRVType_Localised":"SRV Scarab", "ID":35 }
export type LiftoffJournalEvent = JournalEvent & {
    PlayerControlled: boolean;
    Taxi: boolean;
    Multicrew: boolean;
    StarSystem: string;
    SystemAddress: number;
    Body: string;
    BodyID: number;
    OnStation: boolean;
    OnPlanet: boolean;
    Latitude: number;
    Longitude: number;
}

export class LiftoffEvent extends JournalEventDefinition<LiftoffJournalEvent> {
    static value: LiftoffJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        PlayerControlled: {type: 'boolean', description: 'Whether the player is controlling the ship'},
        Taxi: {type: 'boolean', description: 'Whether you\'re in a taxi'},
        Multicrew: {type: 'boolean', description: 'Whether you\'re in a multicrew session'},
        SystemAddress: {type: 'number', description: 'The address of the system you are lifting off in'},
        StarSystem: {type: 'string', description: 'The name of the system you are lifting off in'},
        Body: {type: 'string', description: 'The name of the body you are lifting off on'},
        BodyID: {type: 'number', description: 'The ID of the body you are lifting off on'},
        OnStation: {type: 'boolean', description: 'Whether the touchdown is on a station'},
        OnPlanet: {type: 'boolean', description: 'Whether the touchdown is on a planet'},
        Latitude: {type: 'number', description: 'The latitude of the touchdown'},
        Longitude: {type: 'number', description: 'The longitude of the touchdown'},
    }

    constructor(event: LiftoffJournalEvent) {
        super(event);
        LiftoffEvent.value = event;
        SystemNameVariable.setVariable(event.StarSystem);
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.Liftoff, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you are lifting off.",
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

