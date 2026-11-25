import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME, VARIABLE_PREFIX} from "../constants";

// { "timestamp":"2024-10-02T22:10:30Z", "event":"Died", "KillerName":"Yakkakus", "KillerShip":"viper", "KillerRank":"Competent" }
// { "timestamp":"2025-05-30T20:20:02Z", "event":"Died", "Killers":[ { "Name":"Cmdr BRITPACKED", "Ship":"corsair", "Rank":"Elite" }, { "Name":"Cmdr 2plain1spicy", "Ship":"corsair", "Rank":"Elite" } ] }
export type DiedJournalEvent = JournalEvent & {
    KillerName: string | undefined,
    KillerShip: string | undefined,
    KillerRank: string | undefined,
    Killers: {
        Name: string,
        Ship: string,
        Rank: string
    }[] | undefined
};

export class DiedEvent extends JournalEventDefinition<DiedEvent> {
    static value: DiedJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        KilledBy: {type: 'string', description: 'A comma-separated list of the players who killed you.'},
        KillerShip: {type: 'string', description: 'Killer\'s ship name'},
        KillerRank: {type: 'string', description: 'Killer\'s rank'},
        KillerName: {type: 'string', description: 'Killer\'s name'}
    }
    private static killedBy: string[];

    constructor(event: DiedJournalEvent) {
        super(event);
        DiedEvent.killedBy = [];
        if (event.Killers) {
            event.Killers.forEach(killer => {
                DiedEvent.killedBy.push(killer.Name);
            });
        } else if (event.KillerName) {
            DiedEvent.killedBy.push(event.KillerName);
        } else {
            DiedEvent.killedBy.push("Unknown");
        }

        DiedEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.Died, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "When you died. Doesn't trigger in the Operations GameMode.",
            name: `${PLUGIN_SHORT_NAME}: ${this.name.replaceAll('Event', '')}`
        }
    }

    public static FirebotVariables(): ReplaceVariable[] {
        return [
            {
                definition: {
                    handle: `${VARIABLE_PREFIX}KilledBy`,
                    description: "List of killers that killed you last. Or a single killer's name. Else it's 'Unknown'",
                    possibleDataOutput: ["text"],
                    categories: ["trigger based"],
                    triggers: {
                        event: [
                            `${EVENT_SOURCE_ID}:${DiedEvent.FirebotEvent().id}`
                        ],
                    },
                },
                evaluator: async () => {
                    return this.killedBy.join(", ");
                }
            },
            ...this.DefaultFirebotVariables()
        ]
    }

    public static FirebotFilters(): EventFilter[] {
        return this.DefaultFirebotFilters();
    }
}
