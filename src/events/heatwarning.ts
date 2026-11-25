import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-10-24T00:47:42Z", "event":"HeatWarning" }
export type HeatWarningJournalEvent = JournalEvent;

export class HeatWarningEvent extends JournalEventDefinition<HeatWarningEvent> {
    static value: HeatWarningJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {}

    constructor(event: HeatWarningJournalEvent) {
        super(event);
        HeatWarningEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.HeatWarning, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you reach around 80% heat.",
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
