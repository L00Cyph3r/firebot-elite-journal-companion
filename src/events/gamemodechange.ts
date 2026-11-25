import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";
import {GameModeVariable} from "../variables/common";

// { "timestamp":"2026-09-25T22:21:43Z", "event":"GameModeChange", "GameMode":"Operation" }
export type GameModeChangeJournalEvent = JournalEvent & {
    GameMode: string;
}

export class GameModeChangeEvent extends JournalEventDefinition<GameModeChangeJournalEvent> {
    static value: GameModeChangeJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        GameMode: {type: 'string', description: `The game mode that the player is currently in (MainGame, Operation)`},
    };

    constructor(event: GameModeChangeJournalEvent) {
        super(event);
        GameModeChangeEvent.value = event;
        GameModeVariable.setVariable(event.GameMode);
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.GameModeChange, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When the game mode changes. Like MainGame or Operation.",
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
