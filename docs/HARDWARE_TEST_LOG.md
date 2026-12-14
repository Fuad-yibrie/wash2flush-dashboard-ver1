# Hardware Test Log

Record physical prototype tests alongside the dashboard. Do not mark a test as passed until observed on real hardware.

| Test | Steps | Expected Dashboard Behavior | Expected Physical Behavior | Actual Result | Pass/Fail | Date |
| --- | --- | --- | --- | --- | --- | --- |
| Bathroom High Float Switch | Raise Bathroom high float switch; keep low switch inactive. | Bathroom shows High = ACTIVE, Low = INACTIVE, Level = `FULL`, warning shown. | Bathroom tank at high threshold; overflow protection intact. | | | |
| Bathroom Low Float Switch | Lower Bathroom water to activate low float switch; high inactive. | Bathroom shows Low = ACTIVE, Level = `LOW`, Select/Start blocked with reason. | Pump prevented from dry-running. | | | |
| Laundry High Float Switch | Raise Laundry high float switch; keep low switch inactive. | Laundry shows High = ACTIVE, Level = `FULL`, warning shown. | Laundry tank at high threshold. | | | |
| Laundry Low Float Switch | Activate Laundry low float switch; high inactive. | Laundry shows Low = ACTIVE, Level = `LOW`, Select/Start blocked with reason. | Pump prevented from dry-running. | | | |
| Vehicle Wash High Float Switch | Raise Vehicle Wash high float switch; keep low switch inactive. | Vehicle Wash shows High = ACTIVE, Level = `FULL`, warning shown. | Vehicle Wash tank at high threshold. | | | |
| Vehicle Wash Low Float Switch | Activate Vehicle Wash low float switch; high inactive. | Vehicle Wash shows Low = ACTIVE, Level = `LOW`, Select/Start blocked with reason. | Pump prevented from dry-running. | | | |
| Master Valve Command | Request Start with valid source, destination, and 6/6 confirmations. | Master Valve COMMAND changes to `OPENING`/`OPEN` only when ESP32 reports it. | Master valve actuates open during `STARTING`/`RUNNING`. | | | |
| Emergency Stop | Press physical Emergency Stop button while IDLE and while RUNNING. | Global `Emergency Stop Active` banner appears; state becomes `EMERGENCY_STOP`; Start disabled. | Hardware cuts power/stops pump & closes valve immediately, independent of Wi-Fi/UI. | | | |
| Sensor Fault (High + Low Active) | Activate both high and low float switches on one source simultaneously. | Source shows `SENSOR_FAULT` (subject to wiring confirmation); Start blocked; fault alert active. | ESP32 blocks pump start for that source. | | | |
| Operation Completion | Run a normal cycle from `READY` through `RUNNING` to completion. | UI transitions `START_REQUESTED` -> `STARTING` -> `RUNNING` -> `COMPLETED`; valve command `CLOSED`. | Pump stops and master valve closes at end of cycle. | | | |
| Communication Loss & Recovery | Disconnect ESP32 / Wi-Fi mid-session, wait 5s, then reconnect. | UI enters `OFFLINE`, hides stale data, shows last update time, disables Start; recovers on reconnect. | Hardware continues safe operation or safe idle independently. | | | |
| Power Interruption & Recovery | Power-cycle ESP32 while dashboard is open. | UI briefly shows `OFFLINE`, then resyncs to controller's post-boot `IDLE`/safe state. | ESP32 boots into safe `IDLE` state with pump off and valve closed. | | | |
| Displayed vs Actual Physical Behavior | Compare dashboard state, valve command, and sensor indicators against physical hardware. | Dashboard accurately reflects ESP32-reported states; manual valves remain owner-confirmed only. | Physical valve/pump/switches match reported controller state. | | | |
