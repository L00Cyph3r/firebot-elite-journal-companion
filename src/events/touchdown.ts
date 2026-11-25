import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {SystemNameVariable} from "../variables/common";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-18T22:10:58Z", "event":"Touchdown", "PlayerControlled":true, "Taxi":false, "Multicrew":false, "StarSystem":"Mbooni", "SystemAddress":1733119939282, "Body":"Mbooni 3 a", "BodyID":24, "OnStation":false, "OnPlanet":true, "Latitude":82.255394, "Longitude":-17.107090 }
export type TouchdownJournalEvent = JournalEvent & {
    PlayerControlled: boolean;
    Taxi: boolean;
    Multicrew: boolean;
    SystemAddress: number;
    StarSystem: string;
    Body: string;
    BodyID: number;
    OnStation: boolean;
    OnPlanet: boolean;
    Latitude: number;
    Longitude: number;
}

export class TouchdownEvent extends JournalEventDefinition<TouchdownJournalEvent> {
    static value: TouchdownJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        PlayerControlled: {type: 'boolean', description: 'Whether the player is controlling the ship'},
        Taxi: {type: 'boolean', description: 'Whether you\'re in a taxi'},
        Multicrew: {type: 'boolean', description: 'Whether you\'re in a multicrew session'},
        SystemAddress: {type: 'number', description: 'The address of the system you are touching down in'},
        StarSystem: {type: 'string', description: 'The name of the system you are touching down in'},
        Body: {type: 'string', description: 'The name of the body you are touching down on'},
        BodyID: {type: 'number', description: 'The ID of the body you are touching down on'},
        OnStation: {type: 'boolean', description: 'Whether the touchdown is on a station'},
        OnPlanet: {type: 'boolean', description: 'Whether the touchdown is on a planet'},
        Latitude: {type: 'number', description: 'The latitude of the touchdown'},
        Longitude: {type: 'number', description: 'The longitude of the touchdown'},
    }

    constructor(event: TouchdownJournalEvent) {
        super(event);
        TouchdownEvent.value = event;
        SystemNameVariable.setVariable(event.StarSystem);
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.Touchdown, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you are touching down.",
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

