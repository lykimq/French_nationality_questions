import { createLogger } from "../utils/logger";
import { clearCloudSpeechCache } from "./cloudSpeechService";

const logger = createLogger("ApplicationCache");

export const clearApplicationCaches = async (): Promise<void> => {
    await clearCloudSpeechCache();
    logger.info("Cleared application caches (speech)");
};
