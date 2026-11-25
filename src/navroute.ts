import {PathLike} from "node:fs";
import path from "path";
import fs from "fs";
import firebot, {TriggeredEvent} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID} from "./constants";
import {
    NavRouteCurrentIndexVariable,
    NavRouteDestinationVariable,
    NavRouteJumpsRemainingVariable,
    NavRouteJumpsTotalVariable, NavRouteNextSystemVariable, NavRouteOriginVariable, NavRouteSystemsVariable
} from "./variables/navroute";
import {SystemNameVariable} from "./variables/common";

type StarPosition = [number, number, number];

export type NavRoute = NavRouteSystem[];
export type NavRouteSystem = {
    StarSystem: string
    SystemAddress: number
    StarPos: StarPosition
    StarClass: string
}

export class NavRouteReader {
    private static readonly NAV_ROUTE_FILE = "NavRoute.json";
    private readonly journalDirectory: PathLike;
    private readonly navFilePath: PathLike;
    private currentSystem: string | undefined;
    private readonly currentRoute: NavRoute;

    constructor(journalDirectory: PathLike) {
        this.journalDirectory = journalDirectory;
        this.navFilePath = path.join(this.journalDirectory.toString(), NavRouteReader.NAV_ROUTE_FILE);
        this.currentRoute = this.readNavRoute();
        this.updateGlobalVariables();
        firebot.events.onTriggered((event: TriggeredEvent) => {
            if (event.source.id === EVENT_SOURCE_ID) {
                this.updateGlobalVariables();
            }
        })
    }


    public updateGlobalVariables() {
        this.currentSystem = SystemNameVariable.value;
        if (this.currentSystem === undefined) {
            return;
        }
        firebot.logger.debug("Updating global variables");
        NavRouteOriginVariable.setVariable(this.getOrigin()?.StarSystem || '');
        NavRouteDestinationVariable.setVariable(this.getDestination()?.StarSystem || '');
        NavRouteJumpsTotalVariable.setVariable(this.getTotalJumps());
        NavRouteJumpsRemainingVariable.setVariable(this.getRemainingJumps());
        NavRouteSystemsVariable.setVariable(this.currentRoute);
        NavRouteCurrentIndexVariable.setVariable(this.getCurrentPositionInRoute())
        NavRouteNextSystemVariable.setVariable(this.getNextSystem()?.StarSystem || '');
    }

    public clear() {
        NavRouteDestinationVariable.setToDefault();
        NavRouteJumpsTotalVariable.setToDefault();
        NavRouteJumpsRemainingVariable.setToDefault();
        NavRouteOriginVariable.setToDefault();
        NavRouteNextSystemVariable.setToDefault();
        NavRouteSystemsVariable.setToDefault();
        NavRouteCurrentIndexVariable.setToDefault();
    }

    public setCurrentSystem(systemName: string): boolean {
        if (!this.isSystemInRoute(systemName)) {
            return false;
        }
        this.currentSystem = systemName;
        return true;
    }

    private isSystemInRoute(systemName: string): boolean {
        firebot.logger.debug(`Searching for system ${systemName}`);
        firebot.logger.debug(`Systems in route: ${this.currentRoute.map(system => system.StarSystem).join(', ')}`)
        let found = false;
        this.currentRoute.forEach((system) => {
            if (system.StarSystem === systemName) {
                found = true;
            }
        });
        return found;
    }

    private readNavRoute(): NavRoute {
        try {
            const navRouteJson = fs.readFileSync(this.navFilePath, 'utf8');
            let data = JSON.parse(navRouteJson);

            return data.Route as NavRoute;
        } catch (error) {
            firebot.logger.error(`Error reading NavRoute file: ${error}`);
            return [];
        }
    }

    public getCurrentPositionInRoute(): number {
        return this.currentRoute.findIndex(route => route.StarSystem === this.currentSystem);
    }

    public getCurrentRoute(): NavRoute {
        return this.currentRoute;
    }

    public getOrigin(): NavRouteSystem | undefined {
        if (this.currentRoute.length === 0) {
            return undefined;
        }
        return this.currentRoute[0];
    }

    public getDestination(): NavRouteSystem | undefined {
        if (this.currentRoute.length === 0) {
            return undefined;
        }
        return this.currentRoute[this.currentRoute.length - 1];
    }

    public getNextSystem(): NavRouteSystem | undefined {
        if (this.currentRoute.length <= 1) {
            return undefined;
        }
        let currentIndex = this.getCurrentPositionInRoute();
        if (currentIndex === -1) {
            return undefined;
        }
        return this.currentRoute[currentIndex + 1];
    }

    public getRemainingJumps(): number {
        if (this.currentRoute.length <= 1) {
            return 0;
        }
        let currentIndex = this.getCurrentPositionInRoute();
        if (currentIndex === -1) {
            return 0;
        }
        return this.currentRoute.length - currentIndex - 1;
    }

    private getTotalJumps() {
        return this.currentRoute.length - 1;
    }
}