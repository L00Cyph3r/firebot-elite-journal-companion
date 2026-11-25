import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2025-04-09T20:57:25Z", "event":"WingAdd", "Name":"Orange Pheonix" }
export type WingAddJournalEvent = JournalEvent & {
    Name: string;
}

export class WingAddEvent extends JournalEventDefinition<WingAddEvent> {
    static value: WingAddJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        Name: {type: "string", description: "Name of the person joining the wing"}
    }

    constructor(event: WingAddJournalEvent) {
        super(event);
        WingAddEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.WingAdd, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When a player joins your wing. " +
                "Will get triggered multiple times in quick success when joining an existing wing.",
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
