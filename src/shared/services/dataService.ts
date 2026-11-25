import { ref, getDownloadURL } from "firebase/storage";
import type { ImageSourcePropType } from "react-native";
import { storage } from "../../config/firebaseConfig";
import { LOCAL_IMAGE_MAP } from "../config";
import { resolveImagePath } from "../utils/imagePathUtils";
import { createLogger } from "../utils/logger";
import { LRUCache } from "../utils/lruCache";
import { getErrorMessage } from "../utils/errorUtils";

const logger = createLogger("DataService");

type CacheEntry<T> = {
    value: T;
    fetchedAt: number;
};

const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutes
const DEFAULT_RETRY_COUNT = 2;
const DEFAULT_RETRY_DELAY_MS = 300;

const IMAGE_CACHE_MAX_SIZE = 100;

const imageCache = new LRUCache<ImageSourcePropType>(IMAGE_CACHE_MAX_SIZE);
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

const shouldRetry = (failureTime: number, ttlMs: number) =>
    now() - failureTime > ttlMs;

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
    const imageRemoved = imageCache.cleanupStaleEntries(DEFAULT_TTL_MS, now);

    if (imageRemoved > 0) {
        logger.debug(`Cleaned up ${imageRemoved} stale image cache entries`);
    }

    return { imageRemoved };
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
    imageCache.clear();
    failedImageCache.clear();
    logger.info("Cleared image caches");
};
