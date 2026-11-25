import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2024-10-21T09:15:58Z", "event":"DockingTimeout", "MarketID":3225166080, "StationName":"Mooz Orbital", "StationType":"Coriolis" }
export type DockingTimeoutJournalEvent = JournalEvent & {
    MarketID: number,
    StationName: string,
    StationName_Localised?: string
    StationType: string,
};

export class DockingTimeoutEvent extends JournalEventDefinition<DockingTimeoutEvent> {
    static value: DockingTimeoutJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        MarketID: {type: "number", description: "ID of the market where the docking timeout occurred"},
        StationName: {type: "string", description: "Name of the station where the docking timeout occurred"},
        StationType: {type: "string", description: "Type of the station where the docking timeout occurred"},
    }

    constructor(event: DockingTimeoutJournalEvent) {
        super(event);
        if (event.StationName_Localised) {
            event.StationName = event.StationName_Localised;
        }
        DockingTimeoutEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.DockingTimeout, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When your docking request has timed out.",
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
