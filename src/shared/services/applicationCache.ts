import { createLogger } from "../utils/logger";
import { clearAllCaches } from "./dataService";
import { clearCloudSpeechCache } from "./cloudSpeechService";

const logger = createLogger("ApplicationCache");

export const clearApplicationCaches = async (): Promise<void> => {
    clearAllCaches();
    await clearCloudSpeechCache();
    logger.info("Cleared application caches (data, images, speech)");
};
