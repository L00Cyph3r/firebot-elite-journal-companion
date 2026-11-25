import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-19T00:00:25Z", "event":"DockingRequested", "MarketID":3223689472, "StationName":"Harper Plant", "StationType":"Orbis", "LandingPads":{ "Small":6, "Medium":12, "Large":5 } }
export type DockingRequestedJournalEvent = JournalEvent & {
    MarketID: number,
    StationName: string,
    StationName_Localised?: string
    StationType: string,
    LandingPads: {
        Small: number,
        Medium: number,
        Large: number,
    }
};

export class DockingRequestedEvent extends JournalEventDefinition<DockingRequestedEvent> {
    static value: DockingRequestedJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        MarketID: {type: "number", description: "ID of the market where the docking request was made"},
        StationName: {type: "string", description: "Name of the station where the docking request was made"},
        StationType: {type: "string", description: "Type of the station where the docking request was made"},
    }

    constructor(event: DockingRequestedJournalEvent) {
        super(event);
        if (event.StationName_Localised) {
            event.StationName = event.StationName_Localised;
        }
        DockingRequestedEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.DockingRequested, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you have requested docking.",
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
