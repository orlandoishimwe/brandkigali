package com.brandkigali.backend.web;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.Map;

/** Allows a number of requests per address within a time window. Held in memory. */
class RateLimiter {

    private final int max;
    private final long windowMillis;
    private final Map<String, Deque<Long>> hits = new HashMap<>();

    RateLimiter(int max, long windowMillis) {
        this.max = max;
        this.windowMillis = windowMillis;
    }

    synchronized boolean allow(String address, long now) {
        hits.values().removeIf(times -> now - times.peekLast() > windowMillis);
        Deque<Long> times = hits.computeIfAbsent(address, key -> new ArrayDeque<>());
        while (!times.isEmpty() && now - times.peekFirst() > windowMillis) {
            times.removeFirst();
        }
        if (times.size() >= max) {
            return false;
        }
        times.addLast(now);
        return true;
    }
}
