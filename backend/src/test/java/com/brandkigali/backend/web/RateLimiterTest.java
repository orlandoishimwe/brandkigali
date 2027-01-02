package com.brandkigali.backend.web;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class RateLimiterTest {

    @Test
    void blocksAfterTheLimitAndOpensAgainLater() {
        RateLimiter limiter = new RateLimiter(2, 10_000);

        assertTrue(limiter.check("a", 0).allowed());
        assertTrue(limiter.check("a", 1).allowed());

        RateLimiter.Result blocked = limiter.check("a", 2_000);
        assertFalse(blocked.allowed());
        assertTrue(blocked.firstBlock());
        assertEquals(8, blocked.retryAfterSeconds());
        assertFalse(limiter.check("a", 3_000).firstBlock());

        assertTrue(limiter.check("b", 3_000).allowed());
        assertTrue(limiter.check("a", 10_000).allowed());
    }
}
