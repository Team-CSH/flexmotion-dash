---
layout: default
---

# Getting Started

## Installation

### Basic

Open `build.dependencies.gradle`. In the `repositories` section add `maven { url = 'https://maven.brott.dev/' }`, and in the `dependencies` section add `implementation 'com.acmerobotics.dashboard:dashboard:0.6.0'`.

Note: If you're using OpenRC or have non-standard SDK dependencies, add the following exclusion.
```groovy
implementation('com.acmerobotics.dashboard:dashboard:0.6.0') {
    exclude group: 'org.firstinspires.ftc'
}
```

### Advanced

1. Clone this repo locally.

1. Append `-SNAPSHOT` to the end of `ext.dashboard_version` in `FtcDashboard/build.gradle`.

1. After making changes, publish them locally with `./gradlew publishToMavenLocal` (this has to be done on each computer).

1. Complete the basic instructions, adjusting the version and adding `mavenLocal()` to `repositories`.

1. Build and deploy like normal.

## Usage

### Basic

1. Connect to the WiFi network broadcast by the RC (the passphrase is located in the `Program and Manage` menu).

1. Navigate to `192.168.49.1:8080/dash` with a phone RC or `192.168.43.1:8080/dash` with a Control Hub.

### Development

1. Install [Node.js](https://nodejs.org/en/download/) if it is not installed already.

1. In `client/`, run `npm install` once to install the dashboard dependencies.

1. To preview the latest client against a robot, set `VITE_REACT_APP_HOST` to its address. The default Control Hub address is `192.168.43.1`; a phone RC is `192.168.49.1`. For example:

   ```sh
   VITE_REACT_APP_HOST=192.168.43.1 npm run dev -- --host 0.0.0.0
   ```

   Run this from `client/`. Open `http://localhost:5173/dash/` to use the current source with the robot's WebSocket. Use the phone RC address instead when applicable.

1. Gradle builds rebuild the client and copy it into the robot-served assets. To update a robot's installed dashboard, rebuild and deploy the dashboard library/app after making client changes.
