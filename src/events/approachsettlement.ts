import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2024-12-06T16:55:54Z", "event":"ApproachSettlement", "Name":"Schade Horizons", "MarketID":3534446848, "StationFaction":{ "Name":"G 41-14 Purple Travel Solutions" }, "StationGovernment":"$government_Corporate;", "StationGovernment_Localised":"Corporate", "StationAllegiance":"Federation", "StationServices":[ "dock", "missions", "rearm", "refuel", "repair", "missionsgenerated", "flightcontroller", "stationoperations", "stationMenu", "shop", "bartender", "vistagenomics", "pioneersupplies" ], "StationEconomy":"$economy_Colony;", "StationEconomy_Localised":"Colony", "StationEconomies":[ { "Name":"$economy_Colony;", "Name_Localised":"Colony", "Proportion":1.000000 } ], "SystemAddress":800751356267, "BodyID":4, "BodyName":"Procyon A 1 a", "Latitude":-20.074551, "Longitude":-121.513954 }
export type ApproachSettlementJournalEvent = JournalEvent & {
    Name: string,
    MarketID: number,
    SystemAddress: number
    BodyID: number
    BodyName: string
    Latitude: number
    Longitude: number
}

export class ApproachSettlementEvent extends JournalEventDefinition<ApproachSettlementJournalEvent> {
    static value: ApproachSettlementJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        SystemAddress: {type: 'number', description: 'The address of the system you are approaching a settlement in'},
        Name: {type: 'string', description: 'The name of the settlement you are approaching'},
        MarketID: {type: 'number', description: 'The ID of the settlement you are approaching'},
        BodyID: {type: 'number', description: 'The ID of the body you are approaching'},
        BodyName: {type: 'string', description: 'The name of the body you are approaching'},
        Latitude: {type: 'number', description: 'The latitude of the settlement you are approaching'},
        Longitude: {type: 'number', description: 'The longitude of the settlement you are approaching'},
    }

    constructor(event: ApproachSettlementJournalEvent) {
        super(event);
        ApproachSettlementEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.ApproachSettlement, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you are approaching a settlement.",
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

