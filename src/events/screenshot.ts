import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-19T22:09:22Z", "event":"Screenshot", "Filename":"\\ED_Pictures\\HighResScreenShot_2026-11-19_22-09-25.bmp", "Width":10240, "Height":5760, "System":"Shinrarta Dezhra", "Body":"Jameson Memorial" }
export type ScreenshotJournalEvent = JournalEvent & {
    Filename: string;
    Width: number;
    Height: number;
    System: string;
    Body: string;
}

export class ScreenshotEvent extends JournalEventDefinition<ScreenshotEvent> {
    static value: ScreenshotJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        Filename: {
            type: "string",
            description: `Filename of the high-res screenshot.<br>Filename example: '\\ED_Pictures\\HighResScreenShot_2026-11-19_22-09-25.bmp'`
        },
        Width: {type: "number", description: "Width of the screenshot"},
        Height: {type: "number", description: "Height of the screenshot"},
        System: {type: "string", description: "Name of the system where the screenshot was taken"},
        Body: {type: "string", description: "Name of the body where the screenshot was taken"},
    }

    constructor(event: ScreenshotJournalEvent) {
        super(event);
        ScreenshotEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.Screenshot, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you take a high-res screenshot.",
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
