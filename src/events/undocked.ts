import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-18T23:19:58Z", "event":"Undocked", "StationName":"Harper Plant", "StationType":"Orbis", "MarketID":3223689472, "Taxi":false, "Multicrew":false }
export type UndockedJournalEvent = JournalEvent & {
    StationName: string
    StationName_Localised?: string
    StationType: string
    MarketID: number
    Taxi: boolean
    Multicrew: boolean
}

export class UndockedEvent extends JournalEventDefinition<UndockedJournalEvent> {
    static value: UndockedJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        StationName: {type: "string", description: "The name of the station."},
        StationType: {type: "string", description: "The type of the station."},
        Taxi: {type: "boolean", description: "Whether you're in a taxi."},
        Multicrew: {type: "boolean", description: "Whether you're in a multicrew."},
    }

    constructor(event: UndockedJournalEvent) {
        super(event);
        if (event.StationName_Localised) {
            event.StationName = event.StationName_Localised;
        }
        UndockedEvent.value = event;
        firebot.logger.info(`Undocked from ${event.StationName} with JournalReader being ${JournalReader.isLive ? 'live' : 'not live'}`);
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.Undocked, event).finally();
    }


    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "After you've undocked.",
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
