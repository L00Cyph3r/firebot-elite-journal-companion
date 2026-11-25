import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-19T00:00:26Z", "event":"DockingGranted", "LandingPad":32, "MarketID":3223689472, "StationName":"Harper Plant", "StationType":"Orbis" }
export type DockingGrantedJournalEvent = JournalEvent & {
    LandingPad: number,
    MarketID: number,
    StationName: string,
    StationName_Localised?: string
    StationType: string,
}

export class DockingGrantedEvent extends JournalEventDefinition<DockingGrantedEvent> {
    static value: DockingGrantedJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        LandingPad: {type: "number", description: "Landing pad number"},
        MarketID: {type: "number", description: "ID of the market where the docking request was granted"},
        StationName: {type: "string", description: "Name of the station where the docking request was granted"},
        StationType: {type: "string", description: "Type of station where the docking request was granted"},
    }

    constructor(event: DockingGrantedJournalEvent) {
        super(event);
        if (event.StationName_Localised) {
            event.StationName = event.StationName_Localised;
        }
        DockingGrantedEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.DockingGranted, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When your docking request has been approved.",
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
