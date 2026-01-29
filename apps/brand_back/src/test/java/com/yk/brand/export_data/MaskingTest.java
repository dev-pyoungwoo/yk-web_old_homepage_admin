package com.yk.brand.export_data;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

public class MaskingTest {

    @Test
    void maskingTest() {
        var user = new User("Hong", 10);

        Assertions.assertEquals("Hong", Masking.maskName(new PlainMask(),user.getName()));
        Assertions.assertEquals("HONG", Masking.maskName(new UpperMask(), user.getName()));
    }
}

class User {
    private final String name;
    private final int age;

    public User(String name, int age) {
        this.age = age;
        this.name = name;
    }

    public String getName() { return this.name; }
}


interface Mask {
    String name(String name);
}

class PlainMask implements Mask {
    @Override
    public String name(String name) {
        return name;
    }
}

class UpperMask implements Mask {
    @Override
    public String name(String name) {
        return name.toUpperCase();
    }
}

class HideMask implements Mask {
    @Override
    public String name(String name) {
        return name.replaceAll(".", "*");
    }
}

class PhoneMask implements Mask {
    @Override
    public String name(String name) {
        return name.replaceAll("(\\d{3})\\d{4}(\\d{4})", "$1****$2");
    }
}

class Masking {

    public static String maskName(Mask mask, String name) {
        return mask.name(name);
    }
}