package com.brandkigali.backend.web;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class InputTest {

    @Test
    void removesHiddenCharacters() {
        assertEquals("Jane Doe", Input.line("  Jane\r\n\u0000  Doe\u202E "));
        assertEquals("one\ntwo", Input.text("one\r\ntwo\u0007"));
    }

    @Test
    void acceptsOnlyRealAddresses() {
        assertTrue("o'brien+web@mail.co.rw".matches(Input.EMAIL));
        assertFalse("a@b".matches(Input.EMAIL));
        assertFalse("a@b.co?subject=x".matches(Input.EMAIL));
    }

    @Test
    void acceptsOnlySafeMediaAddresses() {
        assertTrue("".matches(Input.MEDIA));
        assertTrue("/work/photo.jpg".matches(Input.MEDIA));
        assertTrue("https://example.com/a.png".matches(Input.MEDIA));
        assertFalse("javascript:alert(1)".matches(Input.MEDIA));
        assertFalse("//evil.example/a.png".matches(Input.MEDIA));
        assertFalse("http://example.com/a.png".matches(Input.MEDIA));
    }
}
