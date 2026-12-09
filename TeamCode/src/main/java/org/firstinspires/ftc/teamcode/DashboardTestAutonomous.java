package org.firstinspires.ftc.teamcode;

import com.acmerobotics.dashboard.FtcDashboard;
import com.qualcomm.robotcore.eventloop.opmode.Autonomous;
import com.qualcomm.robotcore.eventloop.opmode.LinearOpMode;

@Autonomous(name = "Dashboard Test Auto", group = "Dashboard Test")
public class DashboardTestAutonomous extends LinearOpMode {
    @Override
    public void runOpMode() throws InterruptedException {
        telemetry = FtcDashboard.getInstance().getTelemetry();
        telemetry.addLine("Dashboard autonomous test");
        telemetry.addData("Status", "Ready");
        telemetry.update();

        waitForStart();

        int step = 0;
        while (opModeIsActive()) {
            telemetry.addData("Step", step++);
            telemetry.addData("Elapsed seconds", getRuntime());
            telemetry.update();
            sleep(100);
        }
    }
}
