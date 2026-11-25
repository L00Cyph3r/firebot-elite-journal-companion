import firebot, {
    EventData,
    EventDefinition,
    EventFilter, FilterSettings,
    ReplaceVariable,
    VariableUsage
} from "@crowbartools/firebot-types";
import {ComparisonType, EVENT_SOURCE_ID, VARIABLE_PREFIX} from "../constants";
import {PresetValue} from "@crowbartools/firebot-types/types/events";

export type JournalEvent = {
    timestamp: Date;
    event: JournalEventType;
}

export type JournalEventPropertyType = 'string' | 'number' | 'boolean';

/**
 * Description of a single property of a journal event, including the type of value it holds.
 */
export interface JournalEventProperty {
    type: JournalEventPropertyType;
    description: string;
}

/**
 * A property can either be a plain description, or a description combined with its type.
 * The plain string form is kept so events that don't (yet) declare types stay valid.
 */
export type JournalEventProperties = Record<string, string | JournalEventProperty>;


export abstract class JournalEventDefinition<T> {
    static value: any;
    static properties: JournalEventProperties;

    protected constructor(_event: T) {
    }

    public static FirebotEvent(): EventDefinition {
        throw new Error(`${this.name} didn't implement 'FirebotEvent()`);
    }

    protected static generateExampleUsage(field: string): string {
        return `${VARIABLE_PREFIX}${this.name.replaceAll('Event', '')}[${field}]`;
    }

    protected static getPropertyDescription(property: string): string {
        const definition = this.properties?.[property];
        if (definition === undefined) return '';
        return typeof definition === 'string' ? definition : definition.description;
    }

    protected static getPropertyType(property: string): JournalEventPropertyType {
        const definition = this.properties?.[property];
        return typeof definition === 'object' && definition !== null ? definition.type : 'string';
    }

    public static getValue(field: string | undefined) {
        if (field) {
            if (field in this.value) {
                // @ts-ignore
                return this.value[field];
            } else {
                return `Field '${field}' is not a valid property of ${this.name}`;
            }
        }
        return this.value;
    }

    public static examples(): VariableUsage[] {
        let examples = [];
        let property: keyof typeof this.properties;
        for (property in this.properties) {
            examples.push({
                usage: this.generateExampleUsage(property),
                description: this.getPropertyDescription(property),
            })
        }

        return examples;
    }

    protected static DefaultFirebotVariables(): ReplaceVariable[] {
        return [
            {
                definition: {
                    handle: `${VARIABLE_PREFIX}${this.name.replaceAll('Event', '')}`,
                    description: `${this.name.replaceAll('Event', '')} Raw Event Data`,
                    possibleDataOutput: ["ALL"],
                    categories: ["trigger based"],
                    triggers: {
                        event: [
                            `${EVENT_SOURCE_ID}:${this.FirebotEvent().id}`
                        ]
                    },
                    examples: this.examples(),
                },
                evaluator: async (_, field: string | undefined) => {
                    return this.getValue(field);
                }
            }
        ]
    }

    protected static DefaultFirebotFilters(): EventFilter[] {
        let filters: EventFilter[] = [];
        let property: keyof typeof this.properties;
        for (property in this.properties) {
            filters.push(this.generateFilter(property, this.getPropertyType(property)));
        }

        return filters;
    }

    protected static generateFilter(property: keyof typeof this.properties, _type: JournalEventPropertyType): EventFilter {
        let valueType: 'number' | 'text' | 'preset' = 'text';
        let comparisonTypes: ComparisonType[] = [
            ComparisonType.IS,
            ComparisonType.IS_NOT,
            ComparisonType.CONTAINS,
            ComparisonType.DOESNT_CONTAIN,
            ComparisonType.CONTAINS_CS,
            ComparisonType.DOESNT_CONTAIN_CS,
            ComparisonType.STARTS_WITH,
            ComparisonType.DOESNT_STARTS_WITH,
            ComparisonType.ENDS_WITH,
            ComparisonType.DOESNT_END_WITH,
            ComparisonType.MATCHES_REGEX,
            ComparisonType.DOESNT_MATCH_REGEX,
            ComparisonType.MATCHES_REGEX_CS,
            ComparisonType.DOESNT_MATCH_REGEX_CS,
        ];
        if (_type === "number") {
            valueType = "number";
            comparisonTypes = [
                ComparisonType.IS,
                ComparisonType.IS_NOT,
                ComparisonType.GREATER_THAN,
                ComparisonType.GREATER_THAN_OR_EQUAL_TO,
                ComparisonType.LESS_THAN,
                ComparisonType.LESS_THAN_OR_EQUAL_TO,
            ];
        } else if (_type === "boolean") {
            valueType = "preset";
            comparisonTypes = [
                ComparisonType.IS,
                ComparisonType.IS_NOT,
            ];
        }

        return {
            id: `${VARIABLE_PREFIX}:${this.name.replaceAll('Event', '')}:${property}`,
            name: property,
            description: this.getPropertyDescription(property),
            events: [
                {eventSourceId: EVENT_SOURCE_ID, eventId: this.FirebotEvent().id},
            ],
            comparisonTypes: comparisonTypes,
            valueType: valueType,
            predicate: async (filterSettings: FilterSettings, eventData: EventData) => {
                const {value, comparisonType} = filterSettings;
                firebot.logger.debug(`Filtering ${this.name} event with valueType: '${valueType}' for property ${property} with value ${JSON.stringify(value)}, comparing with ${JSON.stringify(comparisonType)} with eventdata: ${JSON.stringify(eventData)}`);
                // Non-strict comparison is on purpose
                if (valueType === 'number') {
                    let lhs = Number(value);
                    let rhs = Number(eventData.eventMeta[property]);
                    switch (comparisonType) {
                        case ComparisonType.IS:
                            return rhs === lhs;
                        case ComparisonType.IS_NOT:
                            return rhs !== lhs;
                        case ComparisonType.GREATER_THAN:
                            return rhs > lhs;
                        case ComparisonType.GREATER_THAN_OR_EQUAL_TO:
                            return rhs >= lhs;
                        case ComparisonType.LESS_THAN:
                            return rhs < lhs;
                        case ComparisonType.LESS_THAN_OR_EQUAL_TO:
                            return rhs <= lhs;
                        default:
                            return false;
                    }
                } else if (valueType === 'preset') {
                    let lhs: string = String(value);
                    let rhs: string = String(eventData.eventMeta[property]);
                    switch (comparisonType) {
                        case ComparisonType.IS:
                            return lhs === rhs;
                        case ComparisonType.IS_NOT:
                            return lhs !== rhs;
                        default:
                            return lhs === rhs;
                    }
                } else if (valueType === 'text') {
                    let lhs: string = String(value);
                    let rhs: string = String(eventData.eventMeta[property]);
                    switch (comparisonType) {
                        case ComparisonType.IS:
                            return lhs === rhs;
                        case ComparisonType.IS_NOT:
                            return lhs !== rhs;
                        // @ts-ignore: exists in our enum, not in the Firebot typedef
                        case ComparisonType.CONTAINS:
                            return lhs.toLowerCase().includes(rhs.toLowerCase());
                        // @ts-ignore: exists in our enum, not in the Firebot typedef
                        case ComparisonType.DOESNT_CONTAIN:
                            return !lhs.toLowerCase().includes(rhs.toLowerCase());
                        case ComparisonType.CONTAINS_CS:
                            return lhs.includes(rhs);
                        case ComparisonType.DOESNT_CONTAIN_CS:
                            return !lhs.includes(rhs);
                        case ComparisonType.STARTS_WITH:
                            return lhs.startsWith(rhs);
                        case ComparisonType.DOESNT_STARTS_WITH:
                            return !lhs.startsWith(rhs);
                        case ComparisonType.ENDS_WITH:
                            return lhs.endsWith(rhs);
                        case ComparisonType.DOESNT_END_WITH:
                            return !lhs.endsWith(rhs);
                        case ComparisonType.MATCHES_REGEX:
                            return (new RegExp(lhs)).test(rhs.toLowerCase());
                        case ComparisonType.DOESNT_MATCH_REGEX:
                            return !(new RegExp(lhs)).test(rhs.toLowerCase());
                        case ComparisonType.MATCHES_REGEX_CS:
                            return (new RegExp(lhs)).test(rhs);
                        case ComparisonType.DOESNT_MATCH_REGEX_CS:
                            return !(new RegExp(lhs)).test(rhs);
                        default:
                            return false;
                    }
                }
                return value === eventData.eventMeta[property];
            }
        }
    }
}

export enum JournalEventType {
    AfmuRepairs = "AfmuRepairs",
    AppliedToSquadron = "AppliedToSquadron",
    ApproachBody = "ApproachBody",
    ApproachSettlement = "ApproachSettlement",
    Backpack = "Backpack",
    BackpackChange = "BackpackChange",
    BookDropship = "BookDropship",
    BookTaxi = "BookTaxi",
    Bounty = "Bounty",
    BuyAmmo = "BuyAmmo",
    BuyDrones = "BuyDrones",
    BuyExplorationData = "BuyExplorationData",
    BuyMicroResources = "BuyMicroResources",
    BuySuit = "BuySuit",
    BuyTradeData = "BuyTradeData",
    BuyWeapon = "BuyWeapon",
    CancelDropship = "CancelDropship",
    CancelTaxi = "CancelTaxi",
    Cargo = "Cargo",
    CargoDepot = "CargoDepot",
    CargoTransfer = "CargoTransfer",
    CarrierBankTransfer = "CarrierBankTransfer",
    CarrierBuy = "CarrierBuy",
    CarrierCrewServices = "CarrierCrewServices",
    CarrierDepositFuel = "CarrierDepositFuel",
    CarrierDockingPermission = "CarrierDockingPermission",
    CarrierFinance = "CarrierFinance",
    CarrierJumpCancelled = "CarrierJumpCancelled",
    CarrierJump = "CarrierJump",
    CarrierJumpRequest = "CarrierJumpRequest",
    CarrierLocation = "CarrierLocation",
    CarrierStats = "CarrierStats",
    CarrierTradeOrder = "CarrierTradeOrder",
    ChangeCrewRole = "ChangeCrewRole",
    ClearImpound = "ClearImpound",
    CockpitBreached = "CockpitBreached",
    CodexEntry = "CodexEntry",
    CollectCargo = "CollectCargo",
    CollectItems = "CollectItems",
    ColonisationConstructionDepot = "ColonisationConstructionDepot",
    ColonisationContribution = "ColonisationContribution",
    Commander = "Commander",
    CommitCrime = "CommitCrime",
    CommunityGoal = "CommunityGoal",
    CommunityGoalJoin = "CommunityGoalJoin",
    CreateSuitLoadout = "CreateSuitLoadout",
    CrewAssign = "CrewAssign",
    CrewFire = "CrewFire",
    CrewHire = "CrewHire",
    CrewLaunchFighter = "CrewLaunchFighter",
    CrewMemberJoins = "CrewMemberJoins",
    CrewMemberQuits = "CrewMemberQuits",
    CrewMemberRoleChange = "CrewMemberRoleChange",
    CrimeVictim = "CrimeVictim",
    DatalinkScan = "DatalinkScan",
    DatalinkVoucher = "DatalinkVoucher",
    DataScanned = "DataScanned",
    Died = "Died",
    DiscoveryScan = "DiscoveryScan",
    Disembark = "Disembark",
    Docked = "Docked",
    DockFighter = "DockFighter",
    DockingCancelled = "DockingCancelled",
    DockingDenied = "DockingDenied",
    DockingGranted = "DockingGranted",
    DockingRequested = "DockingRequested",
    DockingTimeout = "DockingTimeout",
    DockSRV = "DockSRV",
    DropshipDeploy = "DropshipDeploy",
    EjectCargo = "EjectCargo",
    Embark = "Embark",
    EndCrewSession = "EndCrewSession",
    EngineerContribution = "EngineerContribution",
    EngineerCraft = "EngineerCraft",
    EngineerProgress = "EngineerProgress",
    EscapeInterdiction = "EscapeInterdiction",
    FactionKillBond = "FactionKillBond",
    FCMaterials = "FCMaterials",
    FetchRemoteModule = "FetchRemoteModule",
    FighterDestroyed = "FighterDestroyed",
    FighterRebuilt = "FighterRebuilt",
    Fileheader = "Fileheader",
    Friends = "Friends",
    FSDJump = "FSDJump",
    FSDTarget = "FSDTarget",
    FSSAllBodiesFound = "FSSAllBodiesFound",
    FSSBodySignals = "FSSBodySignals",
    FSSDiscoveryScan = "FSSDiscoveryScan",
    FSSSignalDiscovered = "FSSSignalDiscovered",
    FuelScoop = "FuelScoop",
    GameModeChange = "GameModeChange",
    HeatDamage = "HeatDamage",
    HeatWarning = "HeatWarning",
    HullDamage = "HullDamage",
    Innocent = "Innocent",
    Interdicted = "Interdicted",
    Interdiction = "Interdiction",
    JetConeBoost = "JetConeBoost",
    JoinACrew = "JoinACrew",
    JoinedSquadron = "JoinedSquadron",
    LaunchDrone = "LaunchDrone",
    LaunchFighter = "LaunchFighter",
    LaunchSRV = "LaunchSRV",
    LaunchVessel = "LaunchVessel",
    LeaveBody = "LeaveBody",
    Liftoff = "Liftoff",
    LoadGame = "LoadGame",
    LoadoutEquipModule = "LoadoutEquipModule",
    Loadout = "Loadout",
    Location = "Location",
    MarketBuy = "MarketBuy",
    MarketID = "MarketID",
    Market = "Market",
    MarketSell = "MarketSell",
    MaterialCollected = "MaterialCollected",
    MaterialDiscovered = "MaterialDiscovered",
    Materials = "Materials",
    MaterialTrade = "MaterialTrade",
    MiningRefined = "MiningRefined",
    MissionAbandoned = "MissionAbandoned",
    MissionAccepted = "MissionAccepted",
    MissionCompleted = "MissionCompleted",
    MissionFailed = "MissionFailed",
    MissionRedirected = "MissionRedirected",
    Missions = "Missions",
    ModuleBuy = "ModuleBuy",
    ModuleInfo = "ModuleInfo",
    ModuleRetrieve = "ModuleRetrieve",
    ModuleSell = "ModuleSell",
    ModuleSellRemote = "ModuleSellRemote",
    ModuleStore = "ModuleStore",
    ModuleSwap = "ModuleSwap",
    MultiSellExplorationData = "MultiSellExplorationData",
    Music = "Music",
    NavBeaconScan = "NavBeaconScan",
    NavRouteClear = "NavRouteClear",
    NavRoute = "NavRoute",
    NpcCrewPaidWage = "NpcCrewPaidWage",
    NpcCrewRank = "NpcCrewRank",
    Outfitting = "Outfitting",
    PayBounties = "PayBounties",
    PayFines = "PayFines",
    PowerplayCollect = "PowerplayCollect",
    PowerplayDeliver = "PowerplayDeliver",
    PowerplayJoin = "PowerplayJoin",
    PowerplayLeave = "PowerplayLeave",
    PowerplayMerits = "PowerplayMerits",
    Powerplay = "Powerplay",
    PowerplayRank = "PowerplayRank",
    PowerplaySalary = "PowerplaySalary",
    Progress = "Progress",
    Promotion = "Promotion",
    ProspectedAsteroid = "ProspectedAsteroid",
    PVPKill = "PVPKill",
    QuitACrew = "QuitACrew",
    Rank = "Rank",
    RebootRepair = "RebootRepair",
    ReceiveText = "ReceiveText",
    RedeemVoucher = "RedeemVoucher",
    RefuelAll = "RefuelAll",
    RefuelPartial = "RefuelPartial",
    RepairAll = "RepairAll",
    RepairDrone = "RepairDrone",
    Repair = "Repair",
    Reputation = "Reputation",
    ReservoirReplenished = "ReservoirReplenished",
    RestockVehicle = "RestockVehicle",
    Resurrect = "Resurrect",
    SAAScanComplete = "SAAScanComplete",
    SAASignalsFound = "SAASignalsFound",
    ScanBaryCentre = "ScanBaryCentre",
    Scanned = "Scanned",
    ScanOrganic = "ScanOrganic",
    Scan = "Scan",
    Screenshot = "Screenshot",
    SearchAndRescue = "SearchAndRescue",
    SelfDestruct = "SelfDestruct",
    SellDrones = "SellDrones",
    SellOrganicData = "SellOrganicData",
    SellSuit = "SellSuit",
    SellWeapon = "SellWeapon",
    SendText = "SendText",
    SetUserShipName = "SetUserShipName",
    ShieldState = "ShieldState",
    ShipLocker = "ShipLocker",
    ShipRedeemed = "ShipRedeemed",
    ShipTargeted = "ShipTargeted",
    ShipyardBuy = "ShipyardBuy",
    ShipyardNew = "ShipyardNew",
    ShipyardRedeem = "ShipyardRedeem",
    ShipyardSell = "ShipyardSell",
    Shipyard = "Shipyard",
    ShipyardSwap = "ShipyardSwap",
    ShipyardTransfer = "ShipyardTransfer",
    Shutdown = "Shutdown",
    SquadronStartup = "SquadronStartup",
    StartJump = "StartJump",
    Statistics = "Statistics",
    StoredModules = "StoredModules",
    StoredShips = "StoredShips",
    SuitLoadout = "SuitLoadout",
    SupercruiseDestinationDrop = "SupercruiseDestinationDrop",
    SupercruiseEntry = "SupercruiseEntry",
    SupercruiseExit = "SupercruiseExit",
    SwitchSuitLoadout = "SwitchSuitLoadout",
    Synthesis = "Synthesis",
    SystemsShutdown = "SystemsShutdown",
    TechnologyBroker = "TechnologyBroker",
    Touchdown = "Touchdown",
    UnderAttack = "UnderAttack",
    Undocked = "Undocked",
    UseConsumable = "UseConsumable",
    USSDrop = "USSDrop",
    VehicleSwitch = "VehicleSwitch",
    WingAdd = "WingAdd",
    WingInvite = "WingInvite",
    WingJoin = "WingJoin",
    WingLeave = "WingLeave",
}