import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-18T22:19:30Z", "event":"DockSRV", "SRVType":"testbuggy", "SRVType_Localised":"SRV Scarab", "ID":35 }
export type DockSRVJournalEvent = JournalEvent & {
    SRVType: string;
    SRVType_Localised: string;
    ID: number;
}

export class DockSRVEvent extends JournalEventDefinition<DockSRVJournalEvent> {
    static value: DockSRVJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        SRVType: {type: 'string', description: 'The type of SRV you are docking'},
        SRVType_Localised: {type: 'string', description: 'The localized name of the SRV type you are docking'},
        ID: {type: 'number', description: 'The ID of the SRV you are docking'},
    }

    constructor(event: DockSRVJournalEvent) {
        super(event);
        DockSRVEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.DockSRV, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you are docking an SRV.",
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

