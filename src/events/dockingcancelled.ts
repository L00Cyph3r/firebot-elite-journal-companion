import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-19T00:01:14Z", "event":"DockingCancelled", "MarketID":3223689472, "StationName":"Harper Plant", "StationType":"Orbis" }
export type DockingCancelledJournalEvent = JournalEvent & {
    MarketID: number,
    StationName: string,
    StationName_Localised?: string
    StationType: string,
}

export class DockingCancelledEvent extends JournalEventDefinition<DockingCancelledEvent> {
    static value: DockingCancelledJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        MarketID: {type: 'number', description: 'Market ID'},
        StationName: {type: 'string', description: 'Station Name'},
        StationType: {type: 'string', description: 'Station Type'},
    }

    constructor(event: DockingCancelledJournalEvent) {
        super(event);
        if (event.StationName_Localised) {
            event.StationName = event.StationName_Localised;
        }
        DockingCancelledEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.DockingCancelled, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you have cancelled your docking request.",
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
