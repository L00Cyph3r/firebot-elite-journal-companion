import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-19T00:01:27Z", "event":"DockingDenied", "Reason":"Distance", "MarketID":3223689472, "StationName":"Harper Plant", "StationType":"Orbis" }
export type DockingDeniedJournalEvent = JournalEvent & {
    Reason: string,
    MarketID: number,
    StationName: string,
    StationName_Localised?: string
    StationType: string,
}

export class DockingDeniedEvent extends JournalEventDefinition<DockingDeniedEvent> {
    static value: DockingDeniedJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        Reason: {type: "string", description: "Reason for docking request denial"},
        StationName: {type: "string", description: "Name of the station where the docking request was denied"},
        StationType: {type: "string", description: "Type of station where the docking request was denied"},
        MarketID: {type: "number", description: "ID of the market where the docking request was denied"},
    }

    constructor(event: DockingDeniedJournalEvent) {
        super(event);
        if (event.StationName_Localised) {
            event.StationName = event.StationName_Localised;
        }
        DockingDeniedEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.DockingDenied, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When your docking request has been denied.",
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
