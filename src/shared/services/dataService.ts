import { ref, getDownloadURL } from "firebase/storage";
import type { ImageSourcePropType } from "react-native";
import { storage } from "../../config/firebaseConfig";
import { LOCAL_DATA_MAP, LOCAL_IMAGE_MAP } from "../config";
import { validateDataStructure } from "../utils/dataValidation";
import { resolveImagePath } from "../utils/imagePathUtils";
import { createLogger } from "../utils/logger";
import { LRUCache } from "../utils/lruCache";
import { getErrorMessage } from "../utils/errorUtils";
import type { FrenchQuestionsData } from "../../types/questionsData";

const logger = createLogger("DataService");

interface HasStringId {
    id: string;
}

const hasStringId = (obj: unknown): obj is HasStringId => {
    return (
        typeof obj === "object" &&
        obj !== null &&
        "id" in obj &&
        typeof (obj as HasStringId).id === "string"
    );
};

type CacheEntry<T> = {
    value: T;
    fetchedAt: number;
};

const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutes
const DEFAULT_RETRY_COUNT = 2;
const DEFAULT_RETRY_DELAY_MS = 300;

const DATA_CACHE_MAX_SIZE = 50;
const IMAGE_CACHE_MAX_SIZE = 100;

const dataCache = new LRUCache<FrenchQuestionsData | Record<string, unknown>>(
    DATA_CACHE_MAX_SIZE
);
const imageCache = new LRUCache<ImageSourcePropType>(IMAGE_CACHE_MAX_SIZE);
const failedDataCache: Map<string, number> = new Map();
const failedImageCache: Map<string, number> = new Map();

const now = () => Date.now();

const isFresh = (
    entry?: CacheEntry<unknown>,
    ttlMs: number = DEFAULT_TTL_MS
) => (entry ? now() - entry.fetchedAt < ttlMs : false);

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface LoadOptions {
    ttlMs?: number;
    retryCount?: number;
    retryDelayMs?: number;
}

const getLocalJsonData = (
    dataPath: string
): FrenchQuestionsData | Record<string, unknown> | null => {
    return LOCAL_DATA_MAP[dataPath] ?? null;
};

const fetchFirebaseJson = async (
    dataPath: string
): Promise<FrenchQuestionsData | Record<string, unknown> | null> => {
    if (!storage) return null;
    const dataRef = ref(storage, `French_questions/data/${dataPath}`);
    const downloadURL = await getDownloadURL(dataRef);
    const response = await fetch(downloadURL);
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    const jsonData = await response.json();
    const validationResult = validateDataStructure(jsonData, dataPath);

    if (!validationResult.isValid) {
        logger.error(
            `Data validation failed for ${dataPath}:`,
            validationResult.errors
        );
    }
    return jsonData;
};

const shouldRetry = (failureTime: number, ttlMs: number) =>
    now() - failureTime > ttlMs;

const loadJsonResource = async (
    dataPath: string,
    options: LoadOptions = {}
): Promise<FrenchQuestionsData | Record<string, unknown> | null> => {
    const ttlMs = options.ttlMs ?? DEFAULT_TTL_MS;
    const retryCount = options.retryCount ?? DEFAULT_RETRY_COUNT;
    const retryDelayMs = options.retryDelayMs ?? DEFAULT_RETRY_DELAY_MS;

    const cached = dataCache.get(dataPath);
    if (isFresh(cached, ttlMs)) {
        return cached!.value;
    }

    const failedAt = failedDataCache.get(dataPath);
    if (failedAt && !shouldRetry(failedAt, ttlMs)) {
        const localFallback = await getLocalJsonData(dataPath);
        if (localFallback) return localFallback;
        return cached?.value ?? null;
    }

    let lastError: unknown;
    for (let attempt = 0; attempt <= retryCount; attempt++) {
        try {
            const remote = await fetchFirebaseJson(dataPath);
            if (remote) {
                dataCache.set(dataPath, { value: remote, fetchedAt: now() });
                failedDataCache.delete(dataPath);
                return remote;
            }
        } catch (error: unknown) {
            lastError = error;
            if (attempt < retryCount) {
                await delay(retryDelayMs);
            }
        }
    }

    const localData = await getLocalJsonData(dataPath);
    if (localData) {
        dataCache.set(dataPath, { value: localData, fetchedAt: now() });
        failedDataCache.set(dataPath, now());
        return localData;
    }

    failedDataCache.set(dataPath, now());
    logger.error(`Failed to load JSON data: ${dataPath}`, lastError);
    if (lastError) {
        logger.error(`Error details: ${getErrorMessage(lastError)}`);
    }
    return cached?.value ?? null;
};

export const loadJsonCollection = async (
    files: readonly string[],
    directoryPrefix: string = "",
    keySuffixToRemove: string = ".json",
    useIdAsKey: boolean = false,
    options: LoadOptions = {}
): Promise<Record<string, FrenchQuestionsData | Record<string, unknown>>> => {
    const dataMap: Record<
        string,
        FrenchQuestionsData | Record<string, unknown>
    > = {};
    await Promise.all(
        files.map(async (filename) => {
            const fallbackKey = filename.replace(keySuffixToRemove, "");
            const dataPath = `${directoryPrefix}${filename}`;
            const data = await loadJsonResource(dataPath, options);
            const key = useIdAsKey && hasStringId(data) ? data.id : fallbackKey;

            if (data) {
                dataMap[key] = data;
            } else {
                logger.warn(`Failed to load collection item: ${key}`);
            }
        })
    );

    return dataMap;
};

const fetchFirebaseImage = async (
    imagePath: string
): Promise<string | null> => {
    if (!storage) return null;
    const imageRef = ref(storage, `French_questions/pics/${imagePath}`);
    const downloadURL = await getDownloadURL(imageRef);
    return downloadURL;
};

export const loadImageResource = async (
    imagePath: string,
    options: LoadOptions = {}
): Promise<ImageSourcePropType | null> => {
    const ttlMs = options.ttlMs ?? DEFAULT_TTL_MS;
    const retryCount = options.retryCount ?? DEFAULT_RETRY_COUNT;
    const retryDelayMs = options.retryDelayMs ?? DEFAULT_RETRY_DELAY_MS;

    if (!imagePath) return null;

    const resolvedPath = resolveImagePath(imagePath) ?? imagePath;

    const cached = imageCache.get(resolvedPath);
    if (isFresh(cached, ttlMs)) {
        return cached!.value;
    }

    const failedAt = failedImageCache.get(resolvedPath);
    if (failedAt && !shouldRetry(failedAt, ttlMs)) {
        const localImage = LOCAL_IMAGE_MAP[resolvedPath];
        if (localImage) return localImage;
        return cached?.value ?? null;
    }

    if (resolvedPath.startsWith("https://")) {
        const value = { uri: resolvedPath };
        imageCache.set(resolvedPath, { value, fetchedAt: now() });
        failedImageCache.delete(resolvedPath);
        return value;
    }

    if (resolvedPath.startsWith("http://")) {
        logger.warn(`Blocked insecure HTTP image URL: ${resolvedPath}`);
        return null;
    }

    const localImage = LOCAL_IMAGE_MAP[resolvedPath];
    if (localImage) {
        imageCache.set(resolvedPath, { value: localImage, fetchedAt: now() });
        failedImageCache.delete(resolvedPath);
        return localImage;
    }

    const filename = resolvedPath.replace(/^.*[\\/]/, "");
    let lastError: unknown;
    for (let attempt = 0; attempt <= retryCount; attempt++) {
        try {
            const firebaseUrl = await fetchFirebaseImage(filename);
            if (firebaseUrl) {
                const value = { uri: firebaseUrl };
                imageCache.set(resolvedPath, { value, fetchedAt: now() });
                failedImageCache.delete(resolvedPath);
                return value;
            }
        } catch (error: unknown) {
            lastError = error;
            if (attempt < retryCount) {
                await delay(retryDelayMs);
            }
        }
    }

    failedImageCache.set(resolvedPath, now());
    logger.error(`Failed to load image: ${resolvedPath}`, lastError);
    if (lastError) {
        logger.error(`Error details: ${getErrorMessage(lastError)}`);
    }
    return cached?.value ?? null;
};

export const getCachedImage = (
    imagePath: string
): ImageSourcePropType | null => {
    const resolvedPath = resolveImagePath(imagePath) ?? imagePath;
    const cached = imageCache.get(resolvedPath);
    if (cached) {
        return cached.value;
    }
    const localImage = LOCAL_IMAGE_MAP[resolvedPath];
    if (localImage) return localImage;
    const filename = resolvedPath.replace(/^.*[\\/]/, "");
    return imageCache.get(filename)?.value ?? null;
};

const cleanupStaleEntries = () => {
    const dataRemoved = dataCache.cleanupStaleEntries(DEFAULT_TTL_MS, now);
    const imageRemoved = imageCache.cleanupStaleEntries(DEFAULT_TTL_MS, now);

    if (dataRemoved > 0 || imageRemoved > 0) {
        logger.debug(
            `Cleaned up stale cache entries: ${dataRemoved} data, ${imageRemoved} images`
        );
    }

    return { dataRemoved, imageRemoved };
};

let cleanupIntervalId: ReturnType<typeof setInterval> | null = null;

export const startCacheCleanup = (intervalMs: number = 10 * 60 * 1000) => {
    if (cleanupIntervalId) {
        clearInterval(cleanupIntervalId);
    }

    cleanupIntervalId = setInterval(() => {
        cleanupStaleEntries();
    }, intervalMs);

    logger.debug(
        `Started periodic cache cleanup with interval: ${intervalMs}ms`
    );
};

export const stopCacheCleanup = () => {
    if (cleanupIntervalId) {
        clearInterval(cleanupIntervalId);
        cleanupIntervalId = null;
        logger.debug("Stopped periodic cache cleanup");
    }
};

export const clearAllCaches = () => {
    dataCache.clear();
    imageCache.clear();
    failedDataCache.clear();
    failedImageCache.clear();
    logger.info("Cleared all data and image caches");
};
