import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2025-04-10T17:55:30Z", "event":"SelfDestruct" }
export type SelfDestructJournalEvent = JournalEvent;

export class SelfDestructEvent extends JournalEventDefinition<SelfDestructJournalEvent> {
    static value: SelfDestructJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {}

    constructor(event: SelfDestructJournalEvent) {
        super(event);
        SelfDestructEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.SelfDestruct, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you initiate the self-destruct sequence.",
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
