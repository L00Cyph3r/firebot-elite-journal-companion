# Elite: Dangerous Journal Companion for Firebot

This plugin reads the Journal-file and passes along some of the events as native Firebot events.
There are also a few variables that are available.  
Once you've installed the plugin, head over to 'Events' in Firebot, and when adding a new event, search for 'EDJC' to see a list of events.  

## Installation

To install the plugin, follow these steps:
1. Download the `elite-dangerous-journal-companion.js` from the latest release [here](https://github.com/L00Cyph3r/firebot-elite-journal-companion/releases/latest).
2. In Firebot, go to Tools -> Plugins -> Install From File.
3. Select the downloaded `elite-dangerous-journal-companion.js` file.
4. Click on Configure on the plugin, and then set your Elite: Dangerous journal path (default is at: `C:\Users\<username>\Saved Games\Frontier Developments\Elite Dangerous)`.

## Variables
As far as the variables go, we currently have the following available:
- `$edjcCommanderName` - Commander Name
- `$edjcSystemName` - Current system name
- `$edjcGameMode` - Current game mode (MainGame or Operations)
- `$edjcNavRouteOrigin` - Current route's origin system
- `$edjcNavRouteDestination` - Current route's destination system
- `$edjcNavRouteNextSystem` - Current route's next system
- `$edjcNavRouteJumpsRemaining` - Current route's remaining jumps
- `$edjcNavRouteJumpsTotal` - Current route's total jumps
- `$edjcNavRouteCurrentIndex` - Current route's current index (counts from 0)
- `$edjcNavRouteSystems` - Current route's systems (array)

## Events

- ApproachBody
- ApproachSettlement
- Commander
- CommitCrime
- Died
- Disembark
- Docked
- DockingCancelled
- DockingDenied
- DockingGranted
- DockingRequested
- DockingTimeout
- DockSRV
- Embark
- Friends
- FSDJump
- GameModeChange
- HeatDamage
- HeatWarning
- Interdicted
- Interdiction
- LaunchSRV
- LaunchVessel
- Liftoff
- Location
- NavRouteClear
- NavRoute
- Scan
- Screenshot
- SelfDestruct
- ShieldState
- StartJump
- SupercruiseEntry
- SupercruiseExit
- Touchdown
- Undocked
- WingAdd
- WingInvite
- WingJoin
- WingLeave