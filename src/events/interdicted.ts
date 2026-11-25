import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2024-11-03T00:16:48Z", "event":"Interdicted", "Submitted":true, "Interdictor":"ADMIRAL TOM CRUISE", "IsPlayer":true, "CombatRank":5 }
export type InterdictedJournalEvent = JournalEvent & {
    Submitted: boolean,
    Interdictor: string,
    IsPlayer: boolean,
    CombatRank: number
};

export class InterdictedEvent extends JournalEventDefinition<InterdictedJournalEvent> {
    static value: InterdictedJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        Submitted: {type: "boolean", description: "Did you submit to the interdiction?"},
        Interdictor: {type: "string", description: "Commander that interdicted you"},
        IsPlayer: {type: "boolean", description: "Was it a player"},
        CombatRank: {type: "number", description: "The combat rank of the commander that interdicted you"}
    }

    constructor(event: InterdictedJournalEvent) {
        super(event);
        InterdictedEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.Interdicted, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "Triggers after you've been interdicted.",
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
