import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-20T01:10:39Z", "event":"LaunchVessel", "VesselType":"lander01", "VesselType_Localised":"Nomad", "Loadout":"starter", "ID":34, "PlayerControlled":true }
export type LaunchVesselJournalEvent = JournalEvent & {
    VesselType: string;
    VesselType_Localised: string;
    Loadout: string;
    ID: number;
    PlayerControlled: boolean;
}

export class LaunchVesselEvent extends JournalEventDefinition<LaunchVesselJournalEvent> {
    static value: LaunchVesselJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        VesselType: {type: 'string', description: 'The type of vessel you are launching'},
        VesselType_Localised: {type: 'string', description: 'The localized name of the vessel type you are launching'},
        Loadout: {type: 'string', description: 'The loadout of the vessel you are launching'},
        ID: {type: 'number', description: 'The ID of the vessel you are launching'},
        PlayerControlled: {type: 'boolean', description: 'Whether the vessel you are launching is player controlled'}
    }

    constructor(event: LaunchVesselJournalEvent) {
        super(event);
        LaunchVesselEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.LaunchVessel, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you are launching a vessel.",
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

