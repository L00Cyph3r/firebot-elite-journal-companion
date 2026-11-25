import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {SystemNameVariable} from "../variables/common";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2024-10-25T13:05:26Z", "event":"Docked", "StationName":"Alexander Enterprise", "StationType":"Coriolis", "Taxi":false, "Multicrew":false, "StarSystem":"Allobog", "SystemAddress":93318364810160, "MarketID":3221838848, "StationFaction":{ "Name":"The Black Widow Corps", "FactionState":"Boom" }, "StationGovernment":"$government_Confederacy;", "StationGovernment_Localised":"Confederacy", "StationServices":[ "dock", "autodock", "blackmarket", "commodities", "contacts", "exploration", "missions", "outfitting", "crewlounge", "rearm", "refuel", "repair", "shipyard", "tuning", "engineer", "missionsgenerated", "facilitator", "flightcontroller", "stationoperations", "powerplay", "searchrescue", "stationMenu", "shop", "livery", "socialspace", "bartender", "vistagenomics", "pioneersupplies", "apexinterstellar", "frontlinesolutions" ], "StationEconomy":"$economy_Terraforming;", "StationEconomy_Localised":"Terraforming", "StationEconomies":[ { "Name":"$economy_Terraforming;", "Name_Localised":"Terraforming", "Proportion":1.000000 } ], "DistFromStarLS":29.782030, "LandingPads":{ "Small":17, "Medium":18, "Large":9 } }
export type DockedJournalEvent = JournalEvent & {
    StationName: string
    StationName_Localised?: string
    StationType: string
    Taxi: boolean
    Multicrew: boolean
    StarSystem: string
    SystemAddress: number
}

export class DockedEvent extends JournalEventDefinition<DockedJournalEvent> {
    static value: DockedJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        StationName: {type: "string", description: "The name of the station."},
        StationType: {type: "string", description: "The type of the station."},
        Taxi: {type: "boolean", description: "Whether you're in a taxi."},
        Multicrew: {type: "boolean", description: "Whether you're in a multicrew."},
        StarSystem: {type: "string", description: "The name of the star system."},
        SystemAddress: {type: "number", description: "The address of the star system."},
    }

    constructor(event: DockedJournalEvent) {
        super(event);
        if (event.StationName_Localised) {
            event.StationName = event.StationName_Localised;
        }
        DockedEvent.value = event;
        SystemNameVariable.setVariable(event.StarSystem);
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.Docked, event).finally();
    }


    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "After you've docked.",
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
