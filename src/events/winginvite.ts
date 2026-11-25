import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2025-04-09T20:57:25Z", "event":"WingInvite", "Name":"Orange Pheonix" }
export type WingInviteJournalEvent = JournalEvent & {
    Name: string;
}

export class WingInviteEvent extends JournalEventDefinition<WingInviteEvent> {
    static value: WingInviteJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        Name: {type: "string", description: "Name of the person joining the wing"}
    }

    constructor(event: WingInviteJournalEvent) {
        super(event);
        WingInviteEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.WingInvite, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you get a wing invite.",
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
