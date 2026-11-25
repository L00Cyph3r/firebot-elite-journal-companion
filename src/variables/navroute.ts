import firebot, {ReplaceVariable} from "@crowbartools/firebot-types";
import {VARIABLE_PREFIX} from "../constants";
import {NavRoute} from "../navroute";

export class NavRouteOriginVariable {
    private static value: string;

    public static getVariable(): ReplaceVariable {
        return {
            definition: {
                handle: `${VARIABLE_PREFIX}${this.name.replaceAll('Variable', '')}`,
                description: "The system name of the first system en route.",
                possibleDataOutput: ["text"],
                categories: ["integrations"],
            },
            evaluator: async () => {
                return this.value;
            }
        }
    }

    public static setToDefault() {
        this.value = '';
    }

    public static setVariable(newValue: string) {
        this.value = newValue;
    }

}
export class NavRouteDestinationVariable {
    private static value: string;

    public static getVariable(): ReplaceVariable {
        return {
            definition: {
                handle: `${VARIABLE_PREFIX}${this.name.replaceAll('Variable', '')}`,
                description: "The system name of the last system en route.",
                possibleDataOutput: ["text"],
                categories: ["integrations"],
            },
            evaluator: async () => {
                return this.value;
            }
        }
    }

    public static setToDefault() {
        this.value = '';
    }

    public static setVariable(newValue: string) {
        this.value = newValue;
    }

}

export class NavRouteJumpsTotalVariable {
    private static value: number;

    public static getVariable(): ReplaceVariable {
        return {
            definition: {
                handle: `${VARIABLE_PREFIX}${this.name.replaceAll('Variable', '')}`,
                description: "Total number of jumps en route.",
                possibleDataOutput: ["number"],
                categories: ["integrations"],
            },
            evaluator: async () => {
                return this.value;
            }
        }
    }

    public static setToDefault() {
        this.value = 0;
    }

    public static setVariable(newValue: number) {
        this.value = newValue;
    }

}

export class NavRouteJumpsRemainingVariable {
    private static value: number;

    public static getVariable(): ReplaceVariable {
        return {
            definition: {
                handle: `${VARIABLE_PREFIX}${this.name.replaceAll('Variable', '')}`,
                description: "Number of jumps remaining en route.",
                possibleDataOutput: ["number"],
                categories: ["integrations"],
            },
            evaluator: async () => {
                return this.value;
            }
        }
    }

    public static setToDefault() {
        this.value = 0;
    }

    public static setVariable(newValue: number) {
        this.value = newValue;
    }

}


export class NavRouteCurrentIndexVariable {
    private static value: number;

    public static getVariable(): ReplaceVariable {
        return {
            definition: {
                handle: `${VARIABLE_PREFIX}${this.name.replaceAll('Variable', '')}`,
                description: "Current index en route. Indexes start at 0.",
                possibleDataOutput: ["number"],
                categories: ["integrations"],
            },
            evaluator: async () => {
                return this.value;
            }
        }
    }

    public static setToDefault() {
        this.value = 0;
    }

    public static setVariable(newValue: number) {
        this.value = newValue;
    }

}

export class NavRouteSystemsVariable {
    private static value: NavRoute = [];

    public static getVariable(): ReplaceVariable {
        return {
            definition: {
                handle: `${VARIABLE_PREFIX}${this.name.replaceAll('Variable', '')}`,
                description: "Get the systems en route",
                possibleDataOutput: ["text", "number", "array", "object"],
                categories: ["integrations"],
                examples: [
                    {
                        description: "Get all the systems en route as an array of objects",
                        usage: "$edjcNavRouteSystems"
                    },
                    {
                        description: "Get the first system en route as an object",
                        usage: "$edjcNavRouteSystems[0]"
                    },
                    {
                        description: "Get the first StarSystem en route",
                        usage: "$edjcNavRouteSystems[0, StarSystem]"
                    },
                    {
                        description: "Get all the StarSystems en route",
                        usage: "$edjcNavRouteSystems[, StarSystem]"
                    },
                    {
                        description: "Get the StarClass of the last system en route",
                        usage: "$edjcNavRouteSystems[-1, StarClass]"
                    },
                    {
                        description: "Get the StarClass of the last system en route",
                        usage: "$edjcNavRouteSystems[-1, StarClass]"
                    },
                    {
                        description: "Get a comma-separated list of systems en route" ,
                        usage: `$arrayJoin[$edjcNavRouteSystems[,StarSystem], ", "]`
                    },
                ]
            },
            evaluator: async (trigger, index: string | undefined, access: string | undefined) => {
                // firebot.logger.debug(`NavRouteSystemsVariable trigger: ${JSON.stringify(trigger)}`);
                // firebot.logger.debug(`NavRouteSystemsVariable args: '${index}', '${access}'`);
                firebot.logger.debug(`NavRouteSystemsVariable system.length: ${JSON.stringify(this.value.length)}`);
                if (index) {
                    let i = parseInt(index);
                    if (i < 0) i = this.value.length + i;
                    let system = this.value[i];
                    if (access) {
                        // @ts-ignore
                        return system[access];
                    } else {
                        return system;
                    }
                } else if (access) {
                    // @ts-ignore
                    return this.value.map((system) => system[access]);

                }

                return this.value;
            }
        }
    }

    public static setToDefault() {
        this.value = [];
    }

    public static setVariable(newValue: NavRoute) {
        this.value = newValue;
    }

}
export class NavRouteNextSystemVariable {
    private static value: string;

    public static getVariable(): ReplaceVariable {
        return {
            definition: {
                handle: `${VARIABLE_PREFIX}${this.name.replaceAll('Variable', '')}`,
                description: "The system name of the next system en route.",
                possibleDataOutput: ["text"],
                categories: ["integrations"],
            },
            evaluator: async () => {
                return this.value;
            }
        }
    }

    public static setToDefault() {
        this.value = '';
    }

    public static setVariable(newValue: string) {
        this.value = newValue;
    }

}
