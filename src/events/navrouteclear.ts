import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2025-04-10T17:55:30Z", "event":"NavRouteClear" }
export type NavRouteClearJournalEvent = JournalEvent;

export class NavRouteClearEvent extends JournalEventDefinition<NavRouteClearJournalEvent> {
    static value: NavRouteClearJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {}

    constructor(event: NavRouteClearJournalEvent) {
        super(event);
        NavRouteClearEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.NavRouteClear, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you clear or finish a route.",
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
