import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// {"timestamp":"2026-05-16T22:08:20Z", "event":"CommitCrime", "CrimeType":"dockingMajorBlockingLandingPad", "Faction":"Teaka Elite Altruists Bagging Cooperative", "Bounty":500 }
export type CommitCrimeJournalEvent = JournalEvent & {
    CrimeType: string,
    Faction: string,
    Bounty: number
};

export class CommitCrimeEvent extends JournalEventDefinition<CommitCrimeJournalEvent> {
    static value: CommitCrimeJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        CrimeType: {type: 'string', description: 'Type of crime committed (internal name)'},
        Faction: {type: 'string', description: 'Name of the faction you committed the crime against'},
        Bounty: {type: 'number', description: 'Amount of credits you will receive for committing the crime'}
    }

    constructor(event: CommitCrimeJournalEvent) {
        super(event);
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.CommitCrime, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you've committed a crime.",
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