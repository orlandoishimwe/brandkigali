package com.brandkigali.backend.web;

import java.util.regex.Pattern;

/** Cleans text before it is validated and stored, and holds the shared input rules. */
final class Input {

    static final String EMAIL = "[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}";

    /** Empty, a path on this site such as /work/photo.jpg, or an https address. */
    static final String MEDIA = "|/(?!/)[A-Za-z0-9._~%/-]+|https://[A-Za-z0-9.-]+(:[0-9]+)?/[A-Za-z0-9._~%/?=&-]*";

    // Control characters, and the invisible characters that can reverse or disguise text
    private static final Pattern UNSAFE = Pattern.compile("[\\p{Cc}\\u202A-\\u202E\\u2066-\\u2069\\uFEFF&&[^\\n\\t]]");

    private Input() { }

    /** A single line: no line breaks or hidden characters, spaces tidied. */
    static String line(String value) {
        return value == null ? null : text(value).replaceAll("\\s+", " ");
    }

    /** Several lines: line breaks are kept. */
    static String text(String value) {
        if (value == null) {
            return null;
        }
        return UNSAFE.matcher(value.replace("\r\n", "\n").replace('\r', '\n')).replaceAll("").strip();
    }
}
