import firebot, {Plugin} from "@crowbartools/firebot-types";

import packageInfo from '../package.json';
import fs from "fs";
import {
    CommanderNameVariable, GameModeVariable,
    SystemNameVariable,
} from "./variables/common";
import {JournalReader} from "./reader";
import {
    NavRouteCurrentIndexVariable,
    NavRouteDestinationVariable,
    NavRouteJumpsRemainingVariable,
    NavRouteJumpsTotalVariable, NavRouteNextSystemVariable, NavRouteOriginVariable, NavRouteSystemsVariable
} from "./variables/navroute";
import {FriendsEvent} from "./events/friends";
import {CommanderEvent} from "./events/commander";
import {WingAddEvent} from "./events/wingadd";
import {CommitCrimeEvent} from "./events/commitcrime";
import {DiedEvent} from "./events/died";
import {ShieldStateEvent} from "./events/shieldstate";
import {WingJoinEvent} from "./events/wingjoin";
import {WingInviteEvent} from "./events/winginvite";
import {WingLeaveEvent} from "./events/wingleave";
import {HeatWarningEvent} from "./events/heatwarning";
import {HeatDamageEvent} from "./events/heatdamage";
import {InterdictionEvent} from "./events/interdiction";
import {InterdictedEvent} from "./events/interdicted";
import {SelfDestructEvent} from "./events/selfdestruct";
import {ScanEvent} from "./events/scan";
import {DockingRequestedEvent} from "./events/dockingrequested";
import {DockingGrantedEvent} from "./events/dockinggranted";
import {DockingDeniedEvent} from "./events/dockingdenied";
import {DockingCancelledEvent} from "./events/dockingcancelled";
import {DockingTimeoutEvent} from "./events/dockingtimeout";
import {StartJumpEvent} from "./events/startjump";
import {FSDJumpEvent} from "./events/fsdjump";
import {LocationEvent} from "./events/location";
import {UndockedEvent} from "./events/undocked";
import {DockedEvent} from "./events/docked";
import {NavRouteClearEvent} from "./events/navrouteclear";
import {NavRouteEvent} from "./events/navroute";
import {SupercruiseEntryEvent} from "./events/supercruiseentry";
import {SupercruiseExitEvent} from "./events/supercruiseexit";
import {ApproachBodyEvent} from "./events/approachbody";
import {ApproachSettlementEvent} from "./events/approachsettlement";
import {TouchdownEvent} from "./events/touchdown";
import {DisembarkEvent} from "./events/disembark";
import {EmbarkEvent} from "./events/embark";
import {LaunchSRVEvent} from "./events/launchsrv";
import {LaunchVesselEvent} from "./events/launchvessel";
import {DockSRVEvent} from "./events/docksrv";
import {LiftoffEvent} from "./events/liftoff";
import {ScreenshotEvent} from "./events/screenshot";
import {GameModeChangeEvent} from "./events/gamemodechange";

type Params = {
    journalPath: string;
}
let journalReader: JournalReader | undefined;


const plugin: Plugin<Params> = {
    manifest: {
        icon: {
            type: "custom",
            url: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAMAAABg3Am1AAAAwFBMVEVHcEwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///8zMzPMzMwMDAwFBAQUFBQiIiL6+vrR0dHPz88sLCwbGxsWCABERETYVwDt7e0nJycwMDCJNwDf39+7u7vRUwDX19efn5/+/v7z8/Pl5eXHx8eqqqpra2x8fHxOTk9FGwArEQBzLQBfJgCUlJRbXF2Kioo5OTmrRQLsbRjBTwT/gCo8W39zAAAAE3RSTlMA99gFnuwLjCdbMrPBcz4Z0EzlrdN/+wAAA4RJREFUSMeNVul6okAQDJdGvNCBuVguQUBQBM94JPv+b7UDgyZRSLZ/8M1RRXUz3T28vDyZNOpqCsaK1h1JL/9hr7KCiEOpQ5Aiv/6OH2mIzo3K5hRpo1/fLyLbuJuNxF80On1AjS9GQb/zI6EnADp3EKHzOSXImVMg9H4UGACAENl6iBDkbQlCAAx+kpgIAIAgNs2ckNw044BNhckPBJkBcKozy/PymWK2ILfjxyLbtzPdhPHKj62lntlsQRy3h1y+0DP12LsUhXdZ66ZXSraGLZUelYQzRgFFzLeK0O7T67TcppGeeM5542wjPaLlyrTt8IagsrOeFYFtz88r/cxXhi0ha3ybnD33eDjs3NMb4StaY9hSLcDMvb7PZovQvS80SowUgur9/fvf98Vssa+nBCsNSTseINu5KXz8ZRLXWgHbFAyenJK6mBoBrhnH9/fZ4lhPkGEQ0JWe0tRh6c8JjuGGs1noUu4iKeviMWlZ3cxrAini9dY9hO42Tj3MCQbF3yupI+PA4IRLnplZfCJkG2dmsiGcYDhA7jw6VNYX8NYrXTeTdZ6vE1Nf+qkDSm1j/s0p7lAZm7c2y7T2LQgtvxqlhBdt8NWpbuWQEQCar/TK/CTx+SjbYP42B3RveHVKeIvAm0yvzTRvA8sDlb82nqp3AbvCg8v6Bvtifoo44y4xFgnHg020fCaY0APYqT56XXsTIWBNjn1RJ86e8foy2pTHzaIkdT/oIpufqQf9BoIe5WWWYxJQ7pPUx3WWFlYzIbZ5EiLQl+rmVZdaMyFZezdE1dTuBPxmRQ14M4HbbwSp/0lIGj7ryvokVC5V7a4inK2GqJcR/CTIX5sFwBsLPkswgfXlhuC1rSr1/MRS7vHoWAQwpjVAUevqFJSB3BdYZkAIs+Uj3mK5IfTlgSLc6rQzUjsvnYmIWBBMY/Xpv8/w0CqANmEAdfRwU6iak5aMP9nKZDJL04/KqfVGNLW59akizUsItJIoipI/sBqnVFRbLyAlSGFFuZkF3+i07Qrq9Fjg5JTG0KoNxumJAKXbrNCR3V0Y7tjV4J2KYrMpipMXILwLD/tp45XyqhxmrAVfD7u967LqcF13vztcF7PZx15uvtP34QfbZqSPcI/B7lrPrke31/ZX4u6OhzAMj+6gNxT3RzY8HHeuOGz5q5FGw76oCEAQu+OSP8VAULT+8FuT/AdDFpKgSf4ulgAAAABJRU5ErkJggg==",
        },
        name: "Elite Dangerous Journal Companion",
        description: packageInfo.description,
        author: packageInfo.author,
        version: packageInfo.version,
        repo: "https://github.com/L00Cyph3r/firebot-elite-journal-companion",
        minimumFirebotVersion: {major: 5, minor: 67},
        website: "https://github.com/L00Cyph3r/firebot-elite-journal-companion",
        support: "https://github.com/L00Cyph3r/firebot-elite-journal-companion/issues"
    },
    registers: {
        eventSources: [
            {
                description: "Elite Dangerous Journal Companion",
                events: [
                    // Common
                    ApproachBodyEvent.FirebotEvent(),
                    ApproachSettlementEvent.FirebotEvent(),
                    CommanderEvent.FirebotEvent(),
                    CommitCrimeEvent.FirebotEvent(),
                    DiedEvent.FirebotEvent(),
                    DisembarkEvent.FirebotEvent(),
                    DockedEvent.FirebotEvent(),
                    DockingCancelledEvent.FirebotEvent(),
                    DockingDeniedEvent.FirebotEvent(),
                    DockingGrantedEvent.FirebotEvent(),
                    DockingRequestedEvent.FirebotEvent(),
                    DockingTimeoutEvent.FirebotEvent(),
                    DockSRVEvent.FirebotEvent(),
                    EmbarkEvent.FirebotEvent(),
                    FriendsEvent.FirebotEvent(),
                    FSDJumpEvent.FirebotEvent(),
                    GameModeChangeEvent.FirebotEvent(),
                    HeatDamageEvent.FirebotEvent(),
                    HeatWarningEvent.FirebotEvent(),
                    InterdictedEvent.FirebotEvent(),
                    InterdictionEvent.FirebotEvent(),
                    LaunchSRVEvent.FirebotEvent(),
                    LaunchVesselEvent.FirebotEvent(),
                    LiftoffEvent.FirebotEvent(),
                    LocationEvent.FirebotEvent(),
                    NavRouteClearEvent.FirebotEvent(),
                    NavRouteEvent.FirebotEvent(),
                    ScanEvent.FirebotEvent(),
                    ScreenshotEvent.FirebotEvent(),
                    SelfDestructEvent.FirebotEvent(),
                    ShieldStateEvent.FirebotEvent(),
                    StartJumpEvent.FirebotEvent(),
                    SupercruiseEntryEvent.FirebotEvent(),
                    SupercruiseExitEvent.FirebotEvent(),
                    TouchdownEvent.FirebotEvent(),
                    UndockedEvent.FirebotEvent(),
                    WingAddEvent.FirebotEvent(),
                    WingInviteEvent.FirebotEvent(),
                    WingJoinEvent.FirebotEvent(),
                    WingLeaveEvent.FirebotEvent(),
                ],

                id: "elite-dangerous-journal-companion",
                name: "Elite Dangerous Journal Companion"
            }
        ],
        filters: [
            ...ApproachBodyEvent.FirebotFilters(),
            ...ApproachSettlementEvent.FirebotFilters(),
            ...CommanderEvent.FirebotFilters(),
            ...CommitCrimeEvent.FirebotFilters(),
            ...DiedEvent.FirebotFilters(),
            ...DisembarkEvent.FirebotFilters(),
            ...DockedEvent.FirebotFilters(),
            ...DockingCancelledEvent.FirebotFilters(),
            ...DockingDeniedEvent.FirebotFilters(),
            ...DockingGrantedEvent.FirebotFilters(),
            ...DockingRequestedEvent.FirebotFilters(),
            ...DockingTimeoutEvent.FirebotFilters(),
            ...DockSRVEvent.FirebotFilters(),
            ...EmbarkEvent.FirebotFilters(),
            ...FriendsEvent.FirebotFilters(),
            ...FSDJumpEvent.FirebotFilters(),
            ...GameModeChangeEvent.FirebotFilters(),
            ...HeatDamageEvent.FirebotFilters(),
            ...HeatWarningEvent.FirebotFilters(),
            ...InterdictedEvent.FirebotFilters(),
            ...InterdictionEvent.FirebotFilters(),
            ...LaunchSRVEvent.FirebotFilters(),
            ...LaunchVesselEvent.FirebotFilters(),
            ...LiftoffEvent.FirebotFilters(),
            ...LocationEvent.FirebotFilters(),
            ...NavRouteClearEvent.FirebotFilters(),
            ...NavRouteEvent.FirebotFilters(),
            ...ScanEvent.FirebotFilters(),
            ...ScreenshotEvent.FirebotFilters(),
            ...SelfDestructEvent.FirebotFilters(),
            ...ShieldStateEvent.FirebotFilters(),
            ...StartJumpEvent.FirebotFilters(),
            ...SupercruiseEntryEvent.FirebotFilters(),
            ...SupercruiseExitEvent.FirebotFilters(),
            ...TouchdownEvent.FirebotFilters(),
            ...UndockedEvent.FirebotFilters(),
            ...WingAddEvent.FirebotFilters(),
            ...WingInviteEvent.FirebotFilters(),
            ...WingJoinEvent.FirebotFilters(),
            ...WingLeaveEvent.FirebotFilters(),
        ],
        variables: [
            CommanderNameVariable.getVariable(),
            SystemNameVariable.getVariable(),
            GameModeVariable.getVariable(),

            // NavRoute
            NavRouteOriginVariable.getVariable(),
            NavRouteDestinationVariable.getVariable(),
            NavRouteNextSystemVariable.getVariable(),
            NavRouteJumpsTotalVariable.getVariable(),
            NavRouteJumpsRemainingVariable.getVariable(),
            NavRouteCurrentIndexVariable.getVariable(),
            NavRouteSystemsVariable.getVariable(),

            // All other events
            ...ApproachBodyEvent.FirebotVariables(),
            ...ApproachSettlementEvent.FirebotVariables(),
            ...CommanderEvent.FirebotVariables(),
            ...CommitCrimeEvent.FirebotVariables(),
            ...DiedEvent.FirebotVariables(),
            ...DisembarkEvent.FirebotVariables(),
            ...DockedEvent.FirebotVariables(),
            ...DockingCancelledEvent.FirebotVariables(),
            ...DockingDeniedEvent.FirebotVariables(),
            ...DockingGrantedEvent.FirebotVariables(),
            ...DockingRequestedEvent.FirebotVariables(),
            ...DockingTimeoutEvent.FirebotVariables(),
            ...DockSRVEvent.FirebotVariables(),
            ...EmbarkEvent.FirebotVariables(),
            ...FriendsEvent.FirebotVariables(),
            ...FSDJumpEvent.FirebotVariables(),
            ...GameModeChangeEvent.FirebotVariables(),
            ...HeatDamageEvent.FirebotVariables(),
            ...HeatWarningEvent.FirebotVariables(),
            ...InterdictedEvent.FirebotVariables(),
            ...InterdictionEvent.FirebotVariables(),
            ...LaunchSRVEvent.FirebotVariables(),
            ...LaunchVesselEvent.FirebotVariables(),
            ...LiftoffEvent.FirebotVariables(),
            ...LocationEvent.FirebotVariables(),
            ...NavRouteClearEvent.FirebotVariables(),
            ...NavRouteEvent.FirebotVariables(),
            ...ScanEvent.FirebotVariables(),
            ...ScreenshotEvent.FirebotVariables(),
            ...SelfDestructEvent.FirebotVariables(),
            ...ShieldStateEvent.FirebotVariables(),
            ...StartJumpEvent.FirebotVariables(),
            ...SupercruiseEntryEvent.FirebotVariables(),
            ...SupercruiseExitEvent.FirebotVariables(),
            ...TouchdownEvent.FirebotVariables(),
            ...UndockedEvent.FirebotVariables(),
            ...WingAddEvent.FirebotVariables(),
            ...WingInviteEvent.FirebotVariables(),
            ...WingJoinEvent.FirebotVariables(),
            ...WingLeaveEvent.FirebotVariables(),


        ]
    },
    parametersSchema: [
        {
            name: "journalPath",
            title: "Elite: Dangerous Journal directory",
            description: "Directory of your Elite Dangerous Journal files",
            type: "filepath",
            fileOptions: {
                directoryOnly: true,
                filters: [],
                title: "Select Journal Directory",
                buttonLabel: "Choose Directory"
            },
            default: ""
        }
    ],
    onLoad: (context, isInstalling) => {
        firebot.logger.info('Elite Dangerous Journal Companion loaded');
        firebot.frontendCommunicator.send('edjc:journalPath', context.parameters.journalPath);

        let journalPath = context.parameters.journalPath;
        if (!journalPath) {
            firebot.notifications.add({
                title: 'EDJC Title',
                message: `Elite Dangerous Journal Companion doesn't have a journal directory set. Please configure it in the plugin settings.`,
                type: isInstalling ? "info" : "alert"
            }, false);
            return;
        } else if (!fs.existsSync(journalPath)) {
            firebot.notifications.add({
                title: 'EDJC Title',
                message: `Elite Dangerous Journal Companion directory doesn't exist. Please update it in the plugin settings.`,
                type: "alert"
            }, false);
            return;
        } else {
            // path is set, and exists
            firebot.logger.debug(`Journal path onLoad: ${journalPath}`);
            try {
                journalReader = new JournalReader(journalPath);
                journalReader.start().finally(() => {
                    firebot.logger.info(`Journal reader started`);
                });
            } catch (error) {
                firebot.logger.error(`Error starting journal reader: ${error}`);
            }
        }

    },
    onParameterUpdate: (context) => {
        let journalPath = context.parameters.journalPath;
        journalReader?.stop();
        try {
            journalReader = new JournalReader(journalPath);
            journalReader.start().finally(() => {
                firebot.logger.info(`Journal reader started`);
            });
            firebot.logger.info(`Journal path updated to: ${journalPath}`);
        } catch (error) {
            firebot.logger.error(`Error updating journal path: ${error}`);
        }
    },
    onUnload: (_) => {
        journalReader?.stop();
    }
}

// Register variables
// plugin.registers?.variables?.concat(FriendsEvent.FirebotVariables());

export default plugin;
