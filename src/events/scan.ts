import {JournalEvent, JournalEventDefinition, JournalEventProperty, JournalEventType} from "../journal-events";
import {JournalReader} from "../reader";
import firebot, {EventDefinition, EventFilter, ReplaceVariable} from "@crowbartools/firebot-types";
import {EVENT_SOURCE_ID, PLUGIN_SHORT_NAME} from "../constants";

// { "timestamp":"2026-11-20T20:53:57Z", "event":"Scan", "ScanType":"Detailed", "BodyName":"Byoi Thae GO-O d7-0 8 a", "BodyID":15, "Parents":[ {"Planet":14}, {"Star":0} ], "StarSystem":"Byoi Thae GO-O d7-0", "SystemAddress":11316464323, "DistanceFromArrivalLS":596.412412, "TidalLock":true, "TerraformState":"", "PlanetClass":"Earthlike body", "Atmosphere":"", "AtmosphereType":"EarthLike", "AtmosphereComposition":[ { "Name":"Nitrogen", "Percent":77.047089 }, { "Name":"Oxygen", "Percent":22.919174 } ], "Volcanism":"", "MassEM":0.415741, "Radius":4906747.500000, "SurfaceGravity":6.882473, "SurfaceTemperature":260.462158, "SurfacePressure":69964.679688, "Landable":false, "Composition":{ "Ice":0.000000, "Rock":0.860168, "Metal":0.139832 }, "SemiMajorAxis":920486211.776733, "Eccentricity":0.000000, "OrbitalInclination":-4.370519, "Periapsis":55.591852, "OrbitalPeriod":3232537.806034, "AscendingNode":-66.332724, "MeanAnomaly":125.095605, "RotationPeriod":3327453.435935, "AxialTilt":0.372105, "WasDiscovered":false, "WasMapped":false, "WasFootfalled":false }
export type ScanJournalEvent = JournalEvent & {
    ScanType: string
    BodyName: string
    BodyID: number
    Parents: Parent[]
    StarSystem: string
    SystemAddress: number
    DistanceFromArrivalLS: number
    TidalLock: boolean
    TerraformState: string
    PlanetClass: string
    Atmosphere: string
    AtmosphereType: string
    AtmosphereComposition: AtmosphereComposition[]
    Volcanism: string
    MassEM: number
    Radius: number
    SurfaceGravity: number
    SurfaceTemperature: number
    SurfacePressure: number
    Landable: boolean
    Composition: Composition
    SemiMajorAxis: number
    Eccentricity: number
    OrbitalInclination: number
    Periapsis: number
    OrbitalPeriod: number
    AscendingNode: number
    MeanAnomaly: number
    RotationPeriod: number
    AxialTilt: number
    WasDiscovered: boolean
    WasMapped: boolean
    WasFootfalled: boolean
}

export interface Parent {
    Planet?: number
    Star?: number
}

export interface AtmosphereComposition {
    Name: string
    Percent: number
}

export interface Composition {
    Ice: number
    Rock: number
    Metal: number
}

export class ScanEvent extends JournalEventDefinition<ScanJournalEvent> {
    static value: ScanJournalEvent;
    public static properties: Record<string, JournalEventProperty> = {
        ScanType: {type: 'string', description: "Type of scan"},
        BodyName: {type: 'string', description: "Name of the body"},
        BodyID: {type: 'number', description: "ID of the body"},
        StarSystem: {type: 'string', description: "Name of the star system"},
        SystemAddress: {type: 'number', description: "System address"},
        DistanceFromArrivalLS: {type: 'number', description: "Distance from arrival in light seconds"},
        TidalLock: {type: 'boolean', description: "Is the body tidally locked"},
        TerraformState: {type: 'string', description: "Terraform state of the body"},
        PlanetClass: {type: 'string', description: "Planet class of the body"},
        Atmosphere: {type: 'string', description: "Atmosphere, often empty"},
        AtmosphereType: {type: 'string', description: "Type of atmosphere"},
        Volcanism: {type: 'string', description: "Volcanism of the body"},
        MassEM: {type: 'number', description: "Mass of the body in Earth-Masses"},
        Radius: {type: 'number', description: "Radius of the body in km"},
        SurfaceGravity: {type: 'number', description: "Surface gravity of the body"},
        SurfaceTemperature: {type: 'number', description: "Surface temperature of the body, in Kelvin"},
        SurfacePressure: {type: 'number', description: "Surface pressure of the body in Pascal"},
        Landable: {type: 'boolean', description: "Is the body landable"},
        SemiMajorAxis: {type: 'number', description: "Semi-major axis of the body"},
        Eccentricity: {type: 'number', description: "Eccentricity of the body"},
        OrbitalInclination: {type: 'number', description: "Orbital inclination of the body"},
        Periapsis: {type: 'number', description: "Periapsis of the body"},
        OrbitalPeriod: {type: 'number', description: "Orbital period of the body"},
        AscendingNode: {type: 'number', description: "Ascending node of the body"},
        MeanAnomaly: {type: 'number', description: "Mean anomaly of the body"},
        RotationPeriod: {type: 'number', description: "Rotation period of the body"},
        AxialTilt: {type: 'number', description: "Axial tilt of the body"},
        WasDiscovered: {type: 'boolean', description: "Was the body discovered"},
        WasMapped: {type: 'boolean', description: "Was the body mapped"},
        WasFootfalled: {type: 'boolean', description: "Was the body footfalled"},
    }

    constructor(event: ScanJournalEvent) {
        super(event);
        if (event.ScanType !== "Detailed") return;
        ScanEvent.value = event;
        if (JournalReader.isLive) firebot.events.trigger(EVENT_SOURCE_ID, JournalEventType.Scan, event).finally();
    }

    public static FirebotEvent(): EventDefinition {
        return {
            id: `${this.name.replaceAll('Event', '')}`,
            description: "Fired when a detailed scan event occurs (FSS).",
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
