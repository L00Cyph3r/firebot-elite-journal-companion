import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-10-24T00:47:42Z", "event":"HeatDamage" }
export type HeatDamageJournalEvent = JournalEvent;

export class HeatDamageEvent extends JournalEventDefinition<HeatDamageEvent> {
    static value: HeatDamageJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {}

    constructor(event: HeatDamageJournalEvent) {
        super(event);
        HeatDamageEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.HeatDamage, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you reach around 160% heat.",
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
