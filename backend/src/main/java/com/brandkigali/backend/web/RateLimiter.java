package com.brandkigali.backend.web;

import java.util.HashMap;
import java.util.Map;

/** Counts requests per key in fixed time windows. Held in memory, so it resets on restart. */
class RateLimiter {

    /** retryAfterSeconds is 0 when allowed; firstBlock is true only for the first refusal in a window. */
    record Result(long retryAfterSeconds, boolean firstBlock) {
        boolean allowed() {
            return retryAfterSeconds == 0;
        }
    }

    private static final int MAX_KEYS = 10_000;

    private static final class Window {
        private final long end;
        private int count;

        private Window(long end) {
            this.end = end;
        }
    }

    private final int max;
    private final long windowMillis;
    private final Map<String, Window> windows = new HashMap<>();
    private long nextCleanup;

    RateLimiter(int max, long windowMillis) {
        this.max = max;
        this.windowMillis = windowMillis;
    }

    synchronized Result check(String key, long now) {
        if (now >= nextCleanup || windows.size() >= MAX_KEYS) {
            windows.values().removeIf(w -> now >= w.end);
            if (windows.size() >= MAX_KEYS) {
                windows.clear(); // never let memory grow without limit
            }
            nextCleanup = now + windowMillis;
        }
        Window window = windows.get(key);
        if (window == null || now >= window.end) {
            window = new Window(now + windowMillis);
            windows.put(key, window);
        }
        window.count++;
        if (window.count <= max) {
            return new Result(0, false);
        }
        long seconds = Math.max(1, (window.end - now + 999) / 1000);
        return new Result(seconds, window.count == max + 1);
    }
}
