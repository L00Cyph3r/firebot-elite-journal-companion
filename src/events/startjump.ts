import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-10-23T23:10:28Z", "event":"StartJump", "JumpType":"Hyperspace", "Taxi":false, "StarSystem":"Kuk", "SystemAddress":24859942069665, "StarClass":"M" }
export type StartJumpJournalEvent = JournalEvent & {
    StarSystem: string;
    SystemAddress: number;
    StarClass: string;
    JumpType: string;
    Taxi: boolean;
}

export class StartJumpEvent extends JournalEventDefinition<StartJumpJournalEvent> {
    static value: StartJumpJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        StarSystem: {type: 'string', description: "Star System name"},
        SystemAddress: {type: 'number', description: "System Address"},
        StarClass: {type: 'string', description: "Star Class"},
        JumpType: {type: 'string', description: "Jump Type (Supercruise or Hyperspace)"},
        Taxi: {type: 'boolean', description: "Wether you're in a taxi (APEX)"},
    }

    constructor(event: StartJumpJournalEvent) {
        super(event);
        StartJumpEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.StartJump, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "FSD Jump initiated. Triggers when countdown starts.",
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
