import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-18T22:13:38Z", "event":"LaunchSRV", "SRVType":"testbuggy", "SRVType_Localised":"SRV Scarab", "Loadout":"starter", "ID":35, "PlayerControlled":true }
export type LaunchSRVJournalEvent = JournalEvent & {
    SRVType: string;
    SRVType_Localised: string;
    Loadout: string;
    ID: number;
    PlayerControlled: boolean;
}

export class LaunchSRVEvent extends JournalEventDefinition<LaunchSRVJournalEvent> {
    static value: LaunchSRVJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        SRVType: {type: 'string', description: 'The type of SRV you are launching'},
        SRVType_Localised: {type: 'string', description: 'The localized name of the SRV type you are launching'},
        Loadout: {type: 'string', description: 'The loadout of the SRV you are launching'},
        ID: {type: 'number', description: 'The ID of the SRV you are launching'},
        PlayerControlled: {type: 'boolean', description: 'Whether the SRV you are launching is player controlled'}
    }

    constructor(event: LaunchSRVJournalEvent) {
        super(event);
        LaunchSRVEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.LaunchSRV, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you are launching an SRV.",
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

