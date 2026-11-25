import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2025-04-10T17:55:30Z", "event":"WingJoin", "Others":[ "Xenise", "Orange Pheonix" ] }
export type WingJoinJournalEvent = JournalEvent & {
    Others: string[];
};

export class WingJoinEvent extends JournalEventDefinition<WingJoinEvent> {
    static value: WingJoinJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {}

    constructor(event: WingJoinJournalEvent) {
        super(event);
        WingJoinEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.WingJoin, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you join a wing.",
            name: `${PLUGIN_SHORT_NAME}: ${this.name.replaceAll('Event', '')}`
        }
    }

    public static FirebotVariables(): ReplaceVariable[] {
        return []
    }

    public static FirebotFilters(): EventFilter[] {
        return this.DefaultFirebotFilters();
    }
}
