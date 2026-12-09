package org.firstinspires.ftc.teamcode;

import com.acmerobotics.dashboard.config.Config;

@Config
public class DashboardTestConfig {
    public static double DRIVE_SPEED = 0.65;
    public static int START_DELAY = 2;
    public static boolean ENABLED = true;
    public static Alliance ALLIANCE = Alliance.BLUE;

    public enum Alliance {
        BLUE,
        RED
    }
}
