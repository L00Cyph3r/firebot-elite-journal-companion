import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";
import {SystemNameVariable} from "../variables/common";

// { "timestamp":"2026-10-23T23:10:28Z", "event":"StartJump", "JumpType":"Hyperspace", "Taxi":false, "StarSystem":"Kuk", "SystemAddress":24859942069665, "StarClass":"M" }
export type FSDJumpJournalEvent = JournalEvent & {
    Taxi: boolean;
    StarSystem: string;
    StarClass: string;
    JumpDist: number;
    FuelUsed: number;
    FuelLevel: number;
    TravelClass: string;
    Population: number;
}

export class FSDJumpEvent extends JournalEventDefinition<FSDJumpJournalEvent> {
    static value: FSDJumpJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        Taxi: {type: "boolean", description: "Whether the jump was made in a taxi"},
        StarSystem: {type: 'string', description: "Destination star system name"},
        StarClass: {type: 'string', description: "Destination star classification"},
        JumpDist: {type: 'number', description: "Jump distance in light-years"},
        FuelUsed: {type: 'number', description: "Fuel consumed by the jump"},
        FuelLevel: {type: 'number', description: "Remaining fuel level"},
        TravelClass: {type: 'string', description: "Travel class"},
        Population: {type: 'number', description: "Destination system population"},
    }

    constructor(event: FSDJumpJournalEvent) {
        super(event);
        SystemNameVariable.setVariable(event.StarSystem);
        FSDJumpEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.FSDJump, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "Triggers a few seconds after the FSD jump (hyperspace) is completed.",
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
