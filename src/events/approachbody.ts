import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {SystemNameVariable} from "../variables/common";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-18T22:09:05Z", "event":"ApproachBody", "StarSystem":"Mbooni", "SystemAddress":1733119939282, "Body":"Mbooni 3 a", "BodyID":24 }
export type ApproachBodyJournalEvent = JournalEvent & {
    StarSystem: string;
    SystemAddress: number;
    Body: string;
    BodyID: number;
}

export class ApproachBodyEvent extends JournalEventDefinition<ApproachBodyJournalEvent> {
    static value: ApproachBodyJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        StarSystem: {type: 'string', description: 'The name of the system you are approaching a body in'},
        SystemAddress: {type: 'number', description: 'The address of the system you are approaching a body in'},
        Body: {type: 'string', description: 'The name of the body you are approaching'},
        BodyID: {type: 'number', description: 'The ID of the body you are approaching'},
    }

    constructor(event: ApproachBodyJournalEvent) {
        super(event);
        ApproachBodyEvent.value = event;
        SystemNameVariable.setVariable(event.StarSystem);
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.ApproachBody, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you are approaching a body.",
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

