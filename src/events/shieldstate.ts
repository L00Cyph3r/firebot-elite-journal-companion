import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-18T17:52:30Z", "event":"ShieldState", "ShieldsUp":false }
export type ShieldStateJournalEvent = JournalEvent & {
    ShieldsUp: boolean;
}

export class ShieldStateEvent extends JournalEventDefinition<ShieldStateJournalEvent> {
    static value: ShieldStateJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        ShieldsUp: {type: 'boolean', description: `True if shields are up, false if they are down`},
    };

    constructor(event: ShieldStateJournalEvent) {
        super(event);
        ShieldStateEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.ShieldState, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When shield state changes, for ships and on-foot.",
            name: `${PLUGIN_SHORT_NAME}: ${this.name.replaceAll('Event', '')}`
        };
    }

    public static FirebotVariables(): ReplaceVariable[] {
        return this.DefaultFirebotVariables();
    }
    public static FirebotFilters(): EventFilter[] {
        return this.DefaultFirebotFilters();
    }
}
