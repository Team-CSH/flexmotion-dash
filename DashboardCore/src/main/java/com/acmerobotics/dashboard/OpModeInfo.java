package com.acmerobotics.dashboard;

public class OpModeInfo {
    private String name;
    private String group;
    private String flavor;

    public OpModeInfo(String name, String group) {
        this(name, group, "");
    }

    public OpModeInfo(String name, String group, String flavor) {
        this.name = name;
        this.group = group;
        this.flavor = flavor;
    }

    public String getName() {
        return name;
    }

    public String getGroup() {
        return group;
    }

    public String getFlavor() {
        return flavor;
    }
}
