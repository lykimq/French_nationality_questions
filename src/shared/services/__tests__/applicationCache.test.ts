import { clearApplicationCaches } from "../applicationCache";
import { clearAllCaches } from "../dataService";
import { clearCloudSpeechCache } from "../cloudSpeechService";

jest.mock("../dataService", () => ({
    clearAllCaches: jest.fn(),
}));

jest.mock("../cloudSpeechService", () => ({
    clearCloudSpeechCache: jest.fn().mockResolvedValue(undefined),
}));

describe("clearApplicationCaches", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("clears data and speech caches", async () => {
        await clearApplicationCaches();

        expect(clearAllCaches).toHaveBeenCalledTimes(1);
        expect(clearCloudSpeechCache).toHaveBeenCalledTimes(1);
    });
});
