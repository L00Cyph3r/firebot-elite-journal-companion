// { "timestamp":"2026-10-23T23:04:32Z", "event":"Friends", "Status":"Online", "Name":"Heather G" }
import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

export type FriendsJournalEvent = JournalEvent & {
    Status: string;
    Name: string;
}

export class FriendsEvent extends JournalEventDefinition<FriendsJournalEvent> {
    static value: FriendsJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        Name: {type: "string", description: `Name of the commander`},
        Status: {type: "string", description: `'Online' or 'Offline'`},
    };

    constructor(event: FriendsJournalEvent) {
        super(event);
        FriendsEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.Friends, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When a friend comes online or goes offline.",
            name: `${PLUGIN_SHORT_NAME}: Friends (Online/Offline)`
        };
    }

    public static FirebotVariables(): ReplaceVariable[] {
        return this.DefaultFirebotVariables();
    }

    public static FirebotFilters(): EventFilter[] {
        return this.DefaultFirebotFilters();
    }
}
