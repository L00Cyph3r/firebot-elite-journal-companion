import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2024-10-27T12:42:41Z", "event":"EscapeInterdiction", "Interdictor":"Smilla Aenne E. Meister Nr. 5", "IsPlayer":false }
export type InterdictionJournalEvent = JournalEvent & {
    Success: boolean,
    IsPlayer: boolean,
    Interdicted: string,
    CombatRank: number
};

export class InterdictionEvent extends JournalEventDefinition<InterdictionJournalEvent> {
    static value: InterdictionJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        Success: {type: "boolean", description: "Was the interdiction successful"},
        IsPlayer: {type: "boolean", description: "Was it a player"},
        Interdicted: {type: "string", description: "The commander you interdicted"},
        CombatRank: {type: "number", description: "The combat rank of the commander you interdicted"}
    }

    constructor(event: InterdictionJournalEvent) {
        super(event);
        InterdictionEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.Interdiction, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "Triggers after you've completed an interdiction.",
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
