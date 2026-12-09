package org.firstinspires.ftc.teamcode;

import com.acmerobotics.dashboard.FtcDashboard;
import com.qualcomm.robotcore.eventloop.opmode.TeleOp;
import com.qualcomm.robotcore.eventloop.opmode.LinearOpMode;

@TeleOp(name = "Dashboard Test TeleOp", group = "Dashboard Test")
public class DashboardTestTeleOp extends LinearOpMode {
    @Override
    public void runOpMode() throws InterruptedException {
        telemetry = FtcDashboard.getInstance().getTelemetry();
        telemetry.addLine("Dashboard teleop test");
        telemetry.addData("Status", "Ready");
        telemetry.update();

        waitForStart();

        while (opModeIsActive()) {
            telemetry.addData("Left stick", "%.2f, %.2f", gamepad1.left_stick_x, gamepad1.left_stick_y);
            telemetry.addData("Right stick", "%.2f, %.2f", gamepad1.right_stick_x, gamepad1.right_stick_y);
            telemetry.addData("A button", gamepad1.a);
            telemetry.update();
            sleep(50);
        }
    }
}
