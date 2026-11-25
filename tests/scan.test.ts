import {ScanEvent} from "../src/events/scan";
import {EVENT_SOURCE_ID} from "../src/constants";

jest.mock("@crowbartools/firebot-types", () => ({
    __esModule: true,
    default: {
        logger: {
            info: jest.fn(),
            warn: jest.fn(),
            error: jest.fn(),
            debug: jest.fn(),
        },
        events: {
            trigger: jest.fn().mockResolvedValue(undefined),
        },
    },
}));

describe("ScanEvent", () => {
    test("merges the former types map into a single properties map of {type, description}", () => {
        expect((ScanEvent as unknown as {types?: unknown}).types).toBeUndefined();

        const properties = ScanEvent.properties;
        expect(Object.keys(properties)).toHaveLength(30);

        for (const [name, property] of Object.entries(properties)) {
            expect(typeof property).toBe("object");
            expect(["string", "number", "boolean"]).toContain(property.type);
            expect(typeof property.description).toBe("string");
            expect(property.description.length).toBeGreaterThan(0);
            expect(name).toBeTruthy();
        }

        expect(properties.ScanType).toEqual({type: "string", description: "Type of scan"});
        expect(properties.BodyID).toEqual({type: "number", description: "ID of the body"});
        expect(properties.TidalLock).toEqual({type: "boolean", description: "Is the body tidally locked"});
    });

    test("uses the merged types to build filters", () => {
        const filters = ScanEvent.FirebotFilters();
        expect(filters).toHaveLength(Object.keys(ScanEvent.properties).length);

        const byName = (name: string) => filters.find((filter) => filter.name === name);

        expect(byName("ScanType")).toMatchObject({
            description: "Type of scan",
            valueType: "text",
        });
        expect(byName("BodyID")).toMatchObject({
            description: "ID of the body",
            valueType: "number",
        });
        expect(byName("BodyID")?.comparisonTypes).toContain("greater than");
        expect(byName("TidalLock")).toMatchObject({
            description: "Is the body tidally locked",
            valueType: "preset",
        });
        expect(byName("TidalLock")?.comparisonTypes).toEqual(["is", "is not"]);
        expect(byName("BodyID")?.events).toEqual([
            {eventSourceId: EVENT_SOURCE_ID, eventId: `Scan`},
        ]);
    });

    test("builds variable examples from the merged descriptions", () => {
        const examples = ScanEvent.examples();

        expect(examples).toHaveLength(Object.keys(ScanEvent.properties).length);
        expect(examples).toContainEqual({usage: "edjcScan[BodyID]", description: "ID of the body"});
        expect(examples).toContainEqual({usage: "edjcScan[TidalLock]", description: "Is the body tidally locked"});
    });
});
