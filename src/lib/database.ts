
// Note: AWS DynamoDB is a poor fit for this data model, but it's free while relational
// options are not.

export type Location = {
    locationUuid: string;
    name: string;
    sortId: number;
    icon: string;
    clarifier?: string;
    diagramUrl?: string;
    subLocations: SubLocation[];
};

export type SubLocation = {
    name: string;
    neighbors: string[];
    // Keys are item Uuids
    items: Record<string, Item>;
};

export type Item = {
    // Unique key
    itemUuid: string;

    locationUuid: string;
    subLocationName: string;

    name: string;
    notes: string;
    keywords: string[];
    totalCount: number;
    boxCount: number;
    borrowedCount: number;
}

let fakeLocations: Location[] =  [
    { locationUuid: "lr-01", name: "Living Room", sortId: 1, icon: "armchair", clarifier: "by the window", subLocations: [
        { name: "A0", neighbors: ["B0"], items: {
            "item-01": {
                itemUuid: "item-01",
                locationUuid: "lr-01",
                subLocationName: "A0",
                name: "Matches",
                notes: "A pack of matches",
                keywords: ["keyword1", "keyword2"],
                totalCount: 10,
                boxCount: 1,
                borrowedCount: 0,
            },
            "item-02": {
                itemUuid: "item-02",
                locationUuid: "lr-01",
                subLocationName: "A0",
                name: "Lightbulbs",
                notes: "Boxes of lightbulbs",
                keywords: ["keyword3", "keyword4"],
                totalCount: 8,
                boxCount: 2,
                borrowedCount: 0,
            },
            "item-03": {
                itemUuid: "item-03",
                locationUuid: "lr-01",
                subLocationName: "A0",
                name: "Flashlight",
                notes: "A flashlight",
                keywords: ["keyword5", "keyword6"],
                totalCount: 1,
                boxCount: 0,
                borrowedCount: 1,
            },
        } },
        { name: "A1-01", neighbors: [], items: {} },
        { name: "A1-02", neighbors: [], items: {} },
        { name: "A1-03", neighbors: [], items: {} },
        { name: "A2-01", neighbors: [], items: {} },
        { name: "A2-02", neighbors: [], items: {} },
        { name: "A2-03", neighbors: [], items: {} },
        { name: "B0", neighbors: ["A0"], items: {} },
        { name: "B1-01", neighbors: [], items: {} },
        { name: "B1-02", neighbors: [], items: {} },
        { name: "B1-03", neighbors: [], items: {} },
        { name: "b2-01", neighbors: [], items: {} },
        { name: "b2-02", neighbors: [], items: {} },
        { name: "b2-03", neighbors: [], items: {} },
    ], diagramUrl: "https://dummyimage.com/600x400/000/fff" },
    { locationUuid: "bd-01", name: "Master Bedroom", sortId: 2, icon: "bed", clarifier: "under the bed", subLocations: [] },
    { locationUuid: "bd-02", name: "Guest Bedroom", sortId: 3, icon: "bed", subLocations: [] },
    { locationUuid: "kt-01", name: "Kitchen", sortId: 4, icon: "home", subLocations: [] },
    { locationUuid: "bt-01", name: "Bathroom", sortId: 5, icon: "bath", subLocations: [] },
    { locationUuid: "cl-01", name: "Hall Closet", sortId: 6, icon: "door", clarifier: "by the door", subLocations: [] },
    { locationUuid: "gr-01", name: "Garage", sortId: 7, icon: "package", subLocations: [] },
    { locationUuid: "at-01", name: "Attic", sortId: 8, icon: "archive", clarifier: "north side", subLocations: [] },
];

export async function getLocations(): Promise<Location[]> {
    // Fake a delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // TODO: Implement this function
    return fakeLocations.slice();
}

export async function getLocation(locationUuid: string): Promise<Location> {
    // Fake a delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // TODO: Implement this function
    return getLocations().then(locations => {
        const location = locations.find(location => location.locationUuid === locationUuid);
        if (!location) {
            throw new Error("Location not found");
        }
        return location;
    });
}

export async function updateItem(item: Item) {
    // Fake a delay
    await new Promise(resolve => setTimeout(resolve, 5000));


    const location = fakeLocations.find(l => l.locationUuid === item.locationUuid);
    if (!location) {
        throw new Error("Location not found");
    }
    const subLocation = location.subLocations.find(s => s.name === item.subLocationName);
    if (!subLocation) {
        throw new Error("Sub location not found");
    }
    if (!(item.itemUuid in subLocation.items)) {
        throw new Error("Item not found");
    }
    subLocation.items[item.itemUuid] = item;

    console.log("updated item", item);
}

export async function removeLocation(location: Location) {
    // TODO: Implement this function
    console.log("removing location", location.locationUuid);
    fakeLocations = fakeLocations.filter(l => l.locationUuid !== location.locationUuid);
}

export async function login(password: string): Promise<boolean> {
    // Fake a delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock password check
    return password === "pass";
}

